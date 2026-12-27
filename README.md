<p align="center">
  <img src="src/app/icon.svg" width="76" height="76" alt="" />
</p>

<h1 align="center">Pulung</h1>

<p align="center">
  <strong>A website and back office for a driving school in Surabaya.</strong><br />
  Students pick a package, pay, book lessons and get a student card. Staff run it all from one dashboard.
</p>

<p align="center">
  <a href="https://www.pulung.web.id"><strong>www.pulung.web.id</strong></a>
  &nbsp;·&nbsp;
  <a href="#what-it-does">What it does</a>
  &nbsp;·&nbsp;
  <a href="https://pulung-demo.vercel.app/sign-in"><strong>Try the demo</strong></a>
  &nbsp;·&nbsp;
  <a href="docs/architecture.md">Architecture</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/hero-still.png" />
    <img src="docs/readme/hero.webp" width="100%" alt="A red car drives along one road past five stops: pick a package, pay with QRIS, admin confirms, book a lesson, get your card" />
  </picture>
</p>

<p align="center">
  <sub>Real screens with sample data. Payments are simulated. <a href="docs/readme/hero.mp4">Watch in 1080p</a></sub>
</p>

<p align="center">
  <a href="https://www.pulung.web.id"><img src="https://img.shields.io/website?url=https%3A%2F%2Fwww.pulung.web.id&style=flat-square&label=pulung.web.id" alt="Site status" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-0f172a?style=flat-square" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-strict-1e6fb8?style=flat-square" alt="TypeScript strict" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-d22b3a?style=flat-square" alt="MIT License" /></a>
</p>

## What it does

<table width="100%">
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/checkout-still.png" /><img src="docs/readme/checkout.webp" width="100%" alt="Choosing the automatic package and opening its QRIS payment page" /></picture>
<br /><strong>Choose and pay</strong><br />
Compare three packages, then check out with a QRIS code.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/admin-still.png" /><img src="docs/readme/admin.webp" width="100%" alt="An admin confirms a payment and the waiting count drops from two to one" /></picture>
<br /><strong>Staff confirm it</strong><br />
Waiting payments come first. One click activates the student.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/booking-still.png" /><img src="docs/readme/booking.webp" width="100%" alt="A student books a lesson and the quota goes from one to two of eight" /></picture>
<br /><strong>Book lessons</strong><br />
Pick an open slot at any of the five branches. Clashing times are refused.
</td>
<td width="50%" valign="top">
<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/card-still.png" /><img src="docs/readme/card.webp" width="100%" alt="The digital student card with its QR code" /></picture>
<br /><strong>Carry a student card</strong><br />
Show it on the phone, or download it as a PDF with the invoice.
</td>
</tr>
</table>

Staff can also manage students and instructors, move lessons, and export everything to Excel.

## Try every page

[**Open the demo**](https://pulung-demo.vercel.app/sign-in) and choose **Portal Siswa** (student) or **Panel Admin** (staff). There is no account and no password. You get your own copy of the sample data, so confirm payments and book lessons as you like.

On the live site those pages need an account with a role.

To run it on your own computer, no keys needed:

```bash
git clone https://github.com/katsugtgz/pulung-showcase.git
cd pulung-showcase
pnpm install
pnpm dev
```

Then open `http://localhost:3000/sign-in`. You need Node.js 24 and pnpm.

`pnpm test` runs the tests. Clerk setup, environment variables and the folder layout are in [docs/architecture.md](docs/architecture.md).

[MIT License](LICENSE)
