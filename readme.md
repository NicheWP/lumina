=== Lumina ===

== Description ==
Natural colors, light, depth, motion. Lumina is a modern theme inspired by the colors, ambient light and natural depth of the environment around us, featuring subtle animation on actionable elements.

Lumina is a high-end evolution of the flat design aesthetic to a modern "Post Flat" era. Moving beyond the limitations of "flat" layouts, Lumina introduces a philosophy centered on Atmospheric depth, light and interactive physics. 

Built on a foundation of earthy notes and ambient lighting, the theme utilizes sophisticated color-scheme variations to provide a rich set of color palettes to create a focused, high-contrast environment. With a signature 'card-like' layout, Lumina containerizes content within high-radius surfaces—evoking the premium feel of modern tech—while maintaining sharp, immersive horizon lines for cinematic hero sections.

For more information, see
* [Lumina WordPress Theme](https://nichewp.com/wordpress/lumina/)
* [Lumina Theme Demo](https://lumina.nichewp.com)
* [![Try Lumina in Browser](https://img.shields.io/badge/Live_Demo-WordPress_Playground-blue?style=for-the-badge&logo=wordpress)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/nichewp/lumina/main/blueprint.json)
* [Lumina Technical Documentation](https://nichewp.github.io/lumina/)

== Quick Start Guide ==

= Front (Home) Page = 

This theme is designed to work great whether your front (home) page is your blog or a "static page". This theme has a Template Part called "Home Page Top" that displays either way and you can change it whatever you want. By default, it has several nice Block Patterns in it to get you started.

To check your settings for blog or static page, go to Settings -> Reading in the WordPress Admin Dashboard.

Note that if you have the blog set on the home page, it uses the Template called Index ("index.html"). If you have the home page set to a page, it will use hat page and the blog page uses the Home template ("home.html").

= Menus = 

Right away you'll want to go into the Site Editor and select the navigation menus you want for the default header and the footer. Once you do, those will be saved although if you try out other Header and Footer templates, you will likely have to select menus for those. Some Footers include more than one menu also. 

= Header, Footer, and Blog Layouts = 

One of the cool things about this theme is that we provide numerous Header, Footer, and Blog layouts (Query Loops). While you are in the Site Editor, check them out. Just be sure to replace the "Header Fixed" block not the main Header block. The same thing applies to the "Footer Default". 

For blog layouts, change the "Query Loop" block instead of the Query block.

Note that the theme is setup this way so that you can change the Header, Footer, and Query layout across the entire site. If you change the actual Header Wrapper or Footer Wrapper, those changes will only apply to the specific Template you are editing at the time. e.g. Blog Index, Page, or Post template.

= Page and Block Patterns = 

This theme provides TONS of Block Patterns that you can insert into your pages and posts to quickly build out content. It also includes full Page Patterns that will pull in a whole series of Block Patterns to easily build a Home, About, Services, and/or Portfolio page. 

Note that Block and Page Patterns are copied into your page or post and unlike Block Templates above, edits you make to Block Patterns are stored only on that page or post.

== Creating a Child Theme Using the Create Block Theme Plugin ==
Use the [Create Block Theme](https://wordpress.org/plugins/create-block-theme/) plugin.

1. Install the main Lumina theme
2. Use the Full Site Editor to adjust any Global Styles, Templates, Template Parts, etc. to your liking.
3. Install the Create Block Theme plugin 
4. Use it to export a new child theme of Lumina. 

This will retain your changes while still allowing to load the main Lumina theme to see any major updates provided from version to version. 

== Development Testing ==

Color variations set `settings.custom.color.theme.mode` to `light`, `very-light`, or `dark`. Append `_named` to load named-color styles, for example `very-light_named`.

Run `npx playwright install chromium` once, then `npm run test:columns` to check responsive column layouts in Chromium. The test compiles the SCSS and uses a minimal WordPress column-style fixture; it does not require a WordPress installation.

To use an installed Chrome instead, run `PLAYWRIGHT_CHROMIUM_CHANNEL=chrome npm run test:columns`.

Run `npm run test:js` for JavaScript tests and `python3 -m unittest discover -s tests -p test_pattern_converter.py` for the pattern converter tests (Python 3.10 or later).

== Changelog ==

= v1.0.0 Beta =
December 5, 2026

* Audited and hardened PHP, JavaScript, SCSS, color variations, templates, patterns, and build tooling
* Improved child-theme fallback image handling and pattern persistence
* Improved block-editor pattern previews and List View metadata

= v1.0.0 Alpha = 
September 20, 2026

* Initial theme version

== Copyright ==

Lumina WordPress Theme, (C) 2026 Tim Nicholson / NicheWP
Lumina is distributed under the terms of the GNU GPL.

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 2 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.

This theme bundles the following third-party resources:

=== Images ===

All images are from the following resources and are licensed under CC0/GPL, including modifications made for the Lumina Theme to adjust image sizes.

The image source has been embedded in each images meta data. 

* [Pexels](https://pexels.com) - All images with Pexels in the meta data

* [PX Here](https://pxhere.com) - All images with PX Here in the meta data

=== Fonts === 

== Lato ==
Copyright (c) 2010-2011 by tyPoland Lukasz Dziedzic with Reserved Font Name "Lato". Licensed under the SIL Open Font License, Version 1.1. 
Source: [tyPoland](http://www.typoland.com/)
License: Copyright (c) 2011-2011 by tyPoland Lukasz Dziedzic (http://www.typoland.com/) with Reserved Font Name "Lato". Licensed under the SIL Open Font License, Version 1.1 (http://scripts.sil.org/OFL). 

== Raleway ==
Copyright 2010 [The Raleway Project Authors](impallari@gmail.com), with Reserved Font Name "Raleway".
Source: [The League of Moveable Type](http://theleagueofmoveabletype.com)
License: This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: (http://scripts.sil.org/OFL)

== Lora ==
Copyright 2011 [The Lora Project Authors](https://github.com/cyrealtype/Lora-Cyrillic), with Reserved Font Name "Lora".
Source: [Cyreal](http://cyreal.org)
License: This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: (http://scripts.sil.org/OFL)

== Open Sans ==
Copyright 2020 The Open Sans Project Authors (https://github.com/googlefonts/opensans)
Source: http://www.google.com/get/noto/
License: This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: https://scripts.sil.org/OFL

== Style Script ==
Copyright 2013 [The Style Script Project Authors](https://github.com/googlefonts/style-script)
Source: [Typesetit](http://www.typesetit.com)
License: This Font Software is licensed under the SIL Open Font License, Version 1.1. This license is available with a FAQ at: (https://scripts.sil.org/OFL)

== Roboto Mono ==
Copyright 2015 [The Roboto Mono Project Authors](https://github.com/googlefonts/robotomono)
Source: [Google](Google.com)
License: Licensed under the Apache License, Version 2.0