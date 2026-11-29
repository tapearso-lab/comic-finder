# Dealer capability matrix

Checked November 29, 2026 (US Central). **H** means HTML-confirmed controls or links, **D** means official documentation or publicly presented controls without raw-form confirmation, and **U** means unverified. A dash means the inspected form lacked a dedicated control or the evidence was inconclusive. See each report for exact names, defaults, values, policy evidence and limitations. All behavior is untested.

| Dealer | Direct discovery | Title / issue | Grading / range | Price | Listing format / availability | Publisher / pedigree |
| --- | --- | --- | --- | --- | --- | --- |
| [eBay](dealers/ebay.md) | Blocked, 403 | D keywords / comic issue U | D general item condition / comic grade U | D both bounds | D auction, Buy It Now, offers, sold and completed | — |
| [MyComicShop](dealers/mycomicshop.md) | Blocked, challenge | D title with issue syntax | D grader, signature and both bounds | D minimum | D stock via bounds, new-release criterion | D both |
| [ComicLink](dealers/comiclink.md) | Blocked, 403 | D auction search / issue U | D graded and uncertified inventory / filters U | — | D auction, exchange, offers / controls U | — |
| [ComicConnect](dealers/comicconnect.md) | H basic and advanced GET | H separate | H grader including Raw and both bounds | — | H fixed price, auction, flash sale, sold toggle | H both |
| [Heritage Auctions](dealers/heritage-auctions.md) | Blocked, 403 | D keywords / issue U | — | — | D archive, auctions, fixed price and offers | — |
| [Shortboxed](dealers/shortboxed.md) | Blocked, 403 | D app browsing / web U | D graded and ungraded inventory / filters U | — | D marketplace and auctions / web filters U | — |
| [HipComic](dealers/hipcomic.md) | Blocked, 403 | D search page / exact fields U | — | — | D All, Auction, Buy It Now | — |
| [Raremarq](dealers/raremarq.md) | Blocked, 403 | U | D graded inventory / filters U | — | D auctions and purchases / filters U | — |
| [QualityComix](dealers/qualitycomix.md) | H basic and advanced GET | H title, issue bounds | H company, Raw Books, Certified, grade bounds, restored toggle | H both bounds | H pending toggle | H both |
| [WTC Comics](dealers/wtc-comics.md) | H keyword GET | H keyword | — | — | — | — |
| [Gray Skull Hobbies](dealers/gray-skull-hobbies.md) | H keyword GET | H keyword | — | — | H in-house catalog link / filter U | — |
| [Reece's Rare Comics](dealers/reeces-rare-comics.md) | H basic and advanced GET | H separate | H company, signature and both bounds | H both bounds | H date field / semantics U | H both |
| [Worldwide Comics](dealers/worldwide-comics.md) | H basic and advanced GET on candidate domain | H separate | H grade sets and CGC control | H both bounds | H For Sale checkbox | H both |
| [Superworld Comics](dealers/superworld-comics.md) | H custom GET | H title and issue list/range field | H third-party grader including No Third-Party Grading, both bounds | — | D Buy It Now and offers / filters U | H publisher |
| [High Grade Comics](dealers/high-grade-comics.md) | H keyword GET and Google site search | H keyword | — | — | — | — |
| [Dale Roberts Comics](dealers/dale-roberts-comics.md) | H basic and advanced GET | H keyword and title / issue U | H raw/company selector labeled Label, both bounds | H both bounds | — | H both |
| [Harley Yee Rare Comics](dealers/harley-yee-rare-comics.md) | H product keyword GET | H keyword | — | — | — | — |

No dealer has an exact-grade search or inclusive server-side bound verified in this pass. Condition and grading-company controls do not establish general certification-label support. See the [research summary](README.md) for implementation priorities and release checks.
