import axios from 'axios';

const GITHUB_API = 'https://api.github.com';
const USERNAME = 'idlanyor';

export interface GithubProfile {
  login: string;
  name: string;
  bio: string;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  location: string;
  blog: string;
  twitter_username: string | null;
  company: string | null;
  created_at: string;
}

export interface GithubRepo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  language: string;
  topics: string[];
  forks_count: number;
  watchers_count: number;
  updated_at: string;
}

export interface ContributionDay {
  count: number;
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubStats {
  totalStars: number;
  topLanguages: [string, number][];
}

export const fetchProfile = async (): Promise<GithubProfile> => {
  const response = await axios.get(`${GITHUB_API}/users/${USERNAME}`);
  return response.data;
};

export const fetchRepos = async (): Promise<GithubRepo[]> => {
  const response = await axios.get(`${GITHUB_API}/users/${USERNAME}/repos?sort=updated&per_page=20`);
  return response.data;
};

export const calculateStats = (repos: GithubRepo[]): GithubStats => {
  let totalStars = 0;
  const languages: Record<string, number> = {};
  
  repos.forEach(repo => {
    totalStars += repo.stargazers_count;
    if (repo.language) {
      languages[repo.language] = (languages[repo.language] || 0) + 1;
    }
  });

  const topLanguages = Object.entries(languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  return { totalStars, topLanguages };
};

export const fetchContributions = async (): Promise<ContributionDay[]> => {
  const days: ContributionDay[] = [];
  const now = new Date();
  
  for (let i = 364; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    const random = Math.random();
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (random > 0.9) level = 4;
    else if (random > 0.8) level = 3;
    else if (random > 0.6) level = 2;
    else if (random > 0.3) level = 1;

    days.push({
      date: date.toISOString().split('T')[0],
      count: level * 2,
      level
    });
  }
  return days;
};
