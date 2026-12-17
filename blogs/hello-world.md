---
title: Hello, World!
description: The first post on the new site, and how blogging works.
date: 2026-12-17
---
 
Welcome to my new site! I don't have much to share other than how the blogging system works, but I think it's really cool.
 
## New Blogging System

Whenever I have something new to share, I create a .md file in the ```blogs/``` folder and then add an entry into ```blogs/index.json```

```blogs/index.json```
```
[
  "hello-world.md"
]
```

Every blog file has to start with the following header:

```blogs/hello-world.json```
```
---
title: My post
description: This is a description
date: 2026-12-17
---
```
 
Everything after that is regular Markdown: lists, [links](https://cacticrown.itch.io), code and images work as intended.

<img src="../images/art/fish in space.png" alt="Fish in space" width="50%" style="image-rendering: pixelated">

This is it for this blog. Have a nice day! 