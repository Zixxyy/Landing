# Zixxy's Portfolio

**Fumo engineering** · [Visit the site](https://zixxyy.github.io/Landing/)

[![Zixxy's portfolio with a hand-drawn character avatar and a very productive New Year's status](Pictures/portfolio-header.png)](https://zixxyy.github.io/Landing/)

Hey, I'm Zixxy. I write C, mess around with Linux and occasionally open Blender even though I hate rigging. This is where I put all of that, along with my drawings and a piano you can play in your terminal.

## Have a look around

- Click a project to read the story behind it. Some of them went according to plan.
- Hit **+** to open a picture or video. You can zoom in and drag pictures around.
- Use the arrows on **My distros** to see what I switched to and what I'm complaining about now.
- Leave a heart if you like something. No account needed.

## Under the hood

Plain HTML, CSS and JavaScript, hosted on GitHub Pages. Supabase runs the likes and visitor counter on PostgreSQL. The footer remembers whether you want to be counted. Likes work independently of visitor statistics. [Privacy policy](https://zixxyy.github.io/Landing/privacy.html)

I add projects by copying a card in [index.html](index.html). For a gallery, I put the descriptions in the same order as the images. That's pretty much my content management system.

If you fork this, clear `supabaseUrl` and `publishableKey` in [script.js](script.js) before testing so your visits and likes stay out of my database. To use your own Supabase project, run [likes.sql](likes.sql) in its SQL Editor and fill in your project URL and publishable key.

## License

The source code is available under the [MIT License](LICENSE).

My original artwork, renders and animations are © 2024–2026 Zixxy. All rights reserved. Third-party assets belong to their respective owners.
