import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'profile', 'config.json');
const OUT_DIR = path.join(ROOT, 'profile', 'data');
const OUT_PATH = path.join(OUT_DIR, 'github.json');

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.log('No GITHUB_TOKEN found; skipping GitHub API fetch (render will use sample data).');
    process.exit(0);
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;

  const query = `
    query($login: String!) {
      user(login: $login) {
        login
        name
        followers { totalCount }
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          restrictedContributionsCount
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                contributionLevel
              }
            }
          }
        }
        repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: STARGAZERS, direction: DESC }) {
          totalCount
          nodes {
            name
            stargazerCount
            languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
          }
        }
        pullRequests { totalCount }
        issues { totalCount }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`,
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status} ${await res.text()}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL returned errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data.user;
  const cc = user.contributionsCollection;
  const cal = cc.contributionCalendar;

  const repos = user.repositories.nodes || [];
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

  const langMap = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges || []) {
      const name = edge.node.name;
      const prev = langMap.get(name) || { name, color: edge.node.color || '#E1141A', size: 0 };
      prev.size += edge.size;
      langMap.set(name, prev);
    }
  }

  const languages = [...langMap.values()]
    .sort((a, b) => b.size - a.size)
    .slice(0, 8);

  const payload = {
    fetchedAt: new Date().toISOString(),
    sample: false,
    user: {
      login: user.login,
      name: user.name,
      followers: user.followers.totalCount,
    },
    stats: {
      commits: cc.totalCommitContributions + cc.restrictedContributionsCount,
      prs: user.pullRequests.totalCount,
      issues: user.issues.totalCount,
      stars: totalStars,
      repos: user.repositories.totalCount,
    },
    calendar: {
      totalContributions: cal.totalContributions,
      weeks: cal.weeks,
    },
    languages,
  };

  await fs.mkdir(OUT_DIR, { recursive: true });
  await fs.writeFile(OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Saved GitHub data for ${username} to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
