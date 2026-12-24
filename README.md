<a href="https://axdsan.github.io/syelo/"><img src="assets/readme/banner.webp" width="100%" alt="Syelo. Say it, and your Linux desktop does it. Beside the name, a glass mouse pointer with a blue sky inside trails yellow stars."></a>

<h1 align="center">With Syelo, the sky is the limit</h1>

<p align="center">
  <b>Syelo</b> (SYEH-loh, /ˈsjelo/) is said like <i>cielo</i>, Spanish for sky.<br>
  You talk to your Linux desktop, and it does what you say.
</p>

<p align="center">
  <a href="https://axdsan.github.io/syelo/"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="https://axdsan.github.io/syelo/#film"><b>Watch the film</b></a> &nbsp;·&nbsp;
  <a href="https://axdsan.github.io/syelo/#try"><b>Try a sentence</b></a> &nbsp;·&nbsp;
  <a href="https://axdsan.github.io/syelo/#name"><b>Hear it say its name</b></a> &nbsp;·&nbsp;
  <a href="#questions"><b>Questions</b></a>
</p>

> [!NOTE]
> **Syelo is not released yet.** It is still under heavy development, and we don't want to release something mediocre. Linux comes first, more platforms will follow.
>
> The code is private for now, and this repository holds the website.
> To hear when that changes, choose **Watch**, **Custom**, **Releases** at the top of this page.

## What it does

Say what you want done. Syelo hears it, looks at your screen and moves the pointer for you. It starts while you are still talking.

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/demo-still.webp">
  <img src="assets/readme/demo.webp" width="100%" alt="On a small desktop somebody says five sentences. “Highlight why clouds float”: the sentence that explains it is marked in yellow. “Circle what one weighs”: 500 tonnes gets a ring. “Write a post about it”: a post is typed and left waiting. “Send it”: it is sent. “Clear the screen”: the marks are gone.">
</picture>

<p align="center"><sub>The demo from the website. The desktop is drawn; the glass bar, the pointer and the stars are the app's own.</sub></p>

## Things to say

| You say | What happens |
|:--|:--|
| “I want you to open my browser, and now search for funny cats” | The browser opens half a second after its name, while the sentence goes on. |
| “Highlight his date of birth” | The words are found in the text of the window and marked, right where they stand. |
| “Close the last three tabs” | Three tabs close. A fourth would have to ask. |
| “Write a post about it”, “make it shorter”, “send it” | The post is written, changed and shown to you. It goes out with the last two words and not before. |
| “Type the passage as soon as the race starts” | It gets ready, watches for the moment and usually starts typing 4 to 54 thousandths of a second after it. |
| “What did that popup say?” | It answers from the last 30 seconds of your screen, also when the popup is gone. |
| “Put a red circle around notes and recipes” | It finds files and folders on your desktop by name, not by what an icon looks like. |
| “Ignore me” | You can talk to whoever is in the room. “I'm back” wakes it up. |
| “Talk back to me” | It reads its replies aloud, in English, with a voice that runs on your own computer. |

## How it works

<table>
  <tr>
    <td width="33%" align="center"><img src="assets/readme/clouds.webp" width="260" alt="Small separate clouds in a blue sky"></td>
    <td width="33%" align="center"><img src="assets/readme/gathering.webp" width="260" alt="The clouds have drifted into one"></td>
    <td width="33%" align="center"><img src="assets/readme/pointer-cloud.webp" width="260" alt="The cloud has taken the shape of a mouse pointer with yellow stars behind it"></td>
  </tr>
  <tr>
    <td valign="top"><b>It hears a draft</b><br>Your words arrive as you say them, about a tenth of a second behind your voice.</td>
    <td valign="top"><b>It works out what you mean</b><br>It reads the text of the window in front and takes a look at the screen, so “that one” and “the second tab” mean something.</td>
    <td valign="top"><b>It moves the pointer</b><br>It clicks, types, scrolls, drags and draws. Meanwhile the pointer is a piece of sky, so you always see who is moving the mouse.</td>
  </tr>
</table>

## How fast it is

| From | To | Time |
|:--|:--|--:|
| the word “browser” in the middle of a sentence | the browser opening | **0.5 s** |
| “scroll down”, once it is heard | the page scrolling | **0.1 s** |
| a word you dictate | the word in the text field | **0.2 to 0.3 s** |
| the moment you told it to wait for | its first key | **4 to 54 ms** |
| a question about an article of 13,000 characters | the answer | **3 s** |

<sub>Typical times on the desktop it is built on (Fedora, KDE Plasma), December 2026.</sub>

## You stay in charge

These are rules in the program. They do not depend on a model behaving.

- **A post waits for “send it”.** It is written, shown to you and left alone until you say so. The same goes for a reply.
- **Closing a window needs your own words for it**, and a permanent delete always asks.
- **“Stop” ends it**, also in the middle of a movement. So do “cancel” and “never mind”.
- **You see what it does.** A small label under the pointer names each step while it happens.

### What leaves your computer

| What | Where it goes |
|:--|:--|
| **Your screen**: pictures of it and the text of the window in front | To the model providers you choose, once you have agreed to each |
| **Your voice** | To a streaming recognizer, or nowhere if you use the one on your own computer. Silence is not sent |
| **The last 30 seconds of the screen** | Kept in memory. Sent only when you ask what just happened |
| **Its spoken replies** | Nowhere. The voice runs on your computer |
| **Usage statistics** | There are none |

## What it runs on

| Desktop | |
|:--|:--|
| **KDE Plasma on Wayland** | Built and used here, on Fedora |
| **X11** | Works |
| **GNOME and other desktops** | Not tested. Some parts are missing, such as its own pointer and moving windows about |
| **Windows and macOS** | Not yet. More platforms will follow |

## Questions

<details>
<summary><b>Can I use it today?</b></summary>
<br>

Not yet, it is still under heavy development. You can [try a few sentences](https://axdsan.github.io/syelo/#try) on the website, on a drawn desktop.
</details>

<details>
<summary><b>Is it open source?</b></summary>
<br>

Not at the moment: the code is private for now. If that changes, it will be said here.
</details>

<details>
<summary><b>How do you say it?</b></summary>
<br>

SYEH-loh, two syllables, the first one stronger. It is the Spanish word *cielo* the way it sounds:

| Word | Sound | Say |
|:--|:--|:--|
| Syelo | /ˈsjelo/ | SYEH-loh |
| *cielo* in Latin America | /ˈsjelo/ | SYEH-loh |
| *cielo* in most of Spain | /ˈθjelo/ | THYEH-loh |

*Cielo* means sky. It is also what you call somebody dear, and that is fine with us.
</details>

<details>
<summary><b>Is there anything it cannot do?</b></summary>
<br>

Plenty. But officially there is one limit, and it is the sky.
</details>

<br>

<p align="center">
  <a href="https://axdsan.github.io/syelo/#name"><img src="assets/readme/pointer.webp" width="96" alt="Syelo's pointer: a glass arrow with a blue sky and two small clouds inside"></a>
</p>
<p align="center"><b>With Syelo, the sky is the limit.</b><br><sub>We are not sorry.</sub></p>

<br>

<sub>This repository holds the website of Syelo. The sky, the pictures, the film's music and the voice that gives its commands were generated with AI. The typeface is Google Sans Flex, under the [SIL Open Font License](assets/syelo-sans-OFL.txt). No licence is given for the rest.</sub>
