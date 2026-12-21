<div align="center">

<img src="icon.svg" alt="SKRT7" width="96" height="96">

# SKRT7

**A fast, personal link-in-bio site built with Google's Material 3 Expressive design.**

<a href="https://s.skrt7.workers.dev"><img src="https://api.iconify.design/material-symbols/open-in-new.svg?color=%231a73e8" width="18" height="18" alt=""> **Open the live site**</a>

<br>

![Hosting](https://img.shields.io/badge/Hosted_on-Cloudflare_Workers-1A73E8?style=flat-square)
![Design](https://img.shields.io/badge/Design-Material_3_Expressive-1A73E8?style=flat-square)
![Auth](https://img.shields.io/badge/Accounts-Supabase_Auth-1A73E8?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-HTML_·_CSS_·_JS-1A73E8?style=flat-square)

<img src="media/showcase.jpg" alt="SKRT7 homepage" width="720">

</div>

<br>

## <img src="https://api.iconify.design/material-symbols/info.svg?color=%231a73e8" width="22" height="22" alt=""> About

SKRT7 gathers my social profiles, projects and experiments on one clean page. There is no framework and no build step: every page is a single self-contained HTML file, so the site loads quickly and is easy to maintain.

<br>

## <img src="https://api.iconify.design/material-symbols/bolt.svg?color=%231a73e8" width="22" height="22" alt=""> Features

<table>
<tr>
<td width="50%" valign="top">

### <img src="https://api.iconify.design/material-symbols/palette.svg?color=%231a73e8" width="20" height="20" alt=""> Design
- Material 3 Expressive shapes, colours and motion
- Light and dark mode that follows the device
- Theme colour picker, saved in the browser
- Smooth page transitions and an interactive mascot

</td>
<td width="50%" valign="top">

### <img src="https://api.iconify.design/material-symbols/person.svg?color=%231a73e8" width="20" height="20" alt=""> Accounts
- Sign up with a username, email and password
- Password reset by email
- Account button on every page, showing your avatar
- Bot protection with Cloudflare Turnstile

</td>
</tr>
<tr>
<td width="50%" valign="top">

### <img src="https://api.iconify.design/material-symbols/forum.svg?color=%231a73e8" width="20" height="20" alt=""> Community
- Public comments wall with likes
- Discord server directory with search
- Add your own server to the list

</td>
<td width="50%" valign="top">

### <img src="https://api.iconify.design/material-symbols/sports-esports.svg?color=%231a73e8" width="20" height="20" alt=""> Game
- Survival Arena: survive six minutes against waves of monsters and bosses
- Live leaderboard with total, best round and weekly rankings
- Optional Discord login to show your avatar on the board

</td>
</tr>
</table>

<br>

## <img src="https://api.iconify.design/material-symbols/apps.svg?color=%231a73e8" width="22" height="22" alt=""> Pages

| | Page | Purpose |
|---|---|---|
| <img src="https://api.iconify.design/material-symbols/home.svg?color=%231a73e8" width="18" height="18" alt=""> | `index.html` | Home: profile, links and live Discord status |
| <img src="https://api.iconify.design/material-symbols/code.svg?color=%231a73e8" width="18" height="18" alt=""> | `projects.html` | Projects and the Discord server directory |
| <img src="https://api.iconify.design/material-symbols/science.svg?color=%231a73e8" width="18" height="18" alt=""> | `science.html` | Science and experiments |
| <img src="https://api.iconify.design/material-symbols/forum.svg?color=%231a73e8" width="18" height="18" alt=""> | `comments.html` | Comments wall |
| <img src="https://api.iconify.design/material-symbols/sports-esports.svg?color=%231a73e8" width="18" height="18" alt=""> | `game.html` | The game |
| <img src="https://api.iconify.design/material-symbols/info.svg?color=%231a73e8" width="18" height="18" alt=""> | `about.html` | About me |
| <img src="https://api.iconify.design/material-symbols/person.svg?color=%231a73e8" width="18" height="18" alt=""> | `account.html` | Log in, sign up, reset password, my account |
| `bots.html` | My Discord bots, with features and commands |
| `discover.html` | Popular and newest member pages |
| `profile.html` | Public member profile pages |
| `credits.html` | People who helped and supported the site |

<br>

## <img src="https://api.iconify.design/material-symbols/cloud.svg?color=%231a73e8" width="22" height="22" alt=""> How it works

| Layer | Technology |
|---|---|
| <img src="https://api.iconify.design/material-symbols/cloud.svg?color=%231a73e8" width="16" height="16" alt=""> Hosting | Cloudflare Workers (static assets) |
| <img src="https://api.iconify.design/material-symbols/dns.svg?color=%231a73e8" width="16" height="16" alt=""> API | Cloudflare Workers for comments, likes and the server directory |
| <img src="https://api.iconify.design/material-symbols/person.svg?color=%231a73e8" width="16" height="16" alt=""> Accounts | Supabase Auth with Row Level Security |
| <img src="https://api.iconify.design/material-symbols/security.svg?color=%231a73e8" width="16" height="16" alt=""> Anti-spam | Cloudflare Turnstile and per-visitor rate limits |
| <img src="https://api.iconify.design/material-symbols/palette.svg?color=%231a73e8" width="16" height="16" alt=""> Design | Material 3 tokens, Material Shapes, Google Sans Flex and Readex Pro |

<br>

## <img src="https://api.iconify.design/material-symbols/security.svg?color=%231a73e8" width="22" height="22" alt=""> Security

- Passwords are never stored by the site. They are handled and hashed by Supabase Auth.
- Public profile data is separate from private account data, and every table uses Row Level Security.
- Every user-supplied string is escaped before it is shown on a page.
- Secret keys live only in the server-side Workers, never in the pages.

Found a vulnerability? Please open a private security advisory on this repository instead of a public issue.

<br>

## <img src="https://api.iconify.design/material-symbols/code.svg?color=%231a73e8" width="22" height="22" alt=""> Run locally

```bash
git clone https://github.com/SKRT7-0day/S.git
cd S
npx wrangler dev
```

Or open any `.html` file directly in a browser. Accounts, comments and the server directory need the live APIs, so they only work on the deployed site.

<br>

<div align="center">

Made by **SKRT7** · [MIT License](LICENSE)

</div>
