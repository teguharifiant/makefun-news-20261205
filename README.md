# The World Today

[![make.fun](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/teguharifiant/makefun-news-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/teguharifiant/makefun-news-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205)

A one-page newspaper front page summing up Saturday, 5 December 2026 in a
single image — built for the
[news-image-20261205 bounty](https://make.fun/bounty/news-image-20261205)
on make.fun.

## The news

The lead story is the mystery plane that flew over Havana on Friday,
4 December 2026, dropping leaflets calling for freedom of the Cuban people.
President Miguel Diaz-Canel denounced the flight as a "flagrant violation"
of Cuban airspace and a "clear counterrevolutionary provocation", and a
Cuban military jet scrambled in pursuit as residents watched from
rooftops. The pilot livestreamed the flight on Facebook; the plane took
off from Summerland Key, Florida, and later landed back there. No group
has claimed responsibility.

Also on the page: Russian strikes on Ukraine that killed at least 25
people and damaged the German embassy in Kyiv, with Germany promising
more IRIS-T air-defence missiles; Bitcoin sliding below $50,000 for the
first time since August 2024 after a US warning about AI and cryptography;
former US national security adviser John Bolton sentenced to six months
in prison; Kim Jong Un ending his first state visit to China; a UN appeal
for $2.8bn for the Horn of Africa; a grenade attack in Lebanon; and unrest
in Papua.

Sources: Reuters, CNN, BBC, WSJ, AP — 5 December 2026.

## How it works

`main.ts` (Node 22, standard library only) draws the whole front page
from scratch — masthead, headlines, body text in a 5x7 pixel font written
for this page, and a drawn illustration of the Havana skyline — and writes
it as a deterministic 1024x1024 PNG to `/output/entry.png` (or
`$MAKEFUN_OUTPUT_DIR/entry.png` outside the grader container). No
network, no clock, no randomness: running it twice produces byte-identical
output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
