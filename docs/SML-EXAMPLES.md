# SkillSwap Markup Language (SML) — Announcement Examples

## 1. Compact Header Banner
```sml
row(gap=10, align="center") {
  badge("LIVE", color="#4E5D42")
  text("Weekend peer skill-swap sprint starts Saturday.", bold=true)
  button("Browse Swaps", url="/swaps", variant="primary")
}
```

## 2. Rich Popup Spotlight
```sml
container(padding=16, radius=12) {
  badge("NEW", color="#8C6239")
  spacer(size=8)
  heading("Curated Atelier Courses Open", level=2)
  paragraph("Learn craft, engineering, and design directly from verified creators.")
  divider()
  row(gap=10) {
    button("Explore Courses", url="/courses", variant="primary")
    button("Check Wallet", url="/wallet", variant="secondary")
  }
}
```

## 3. Media Announcement (Image, Video & Audio)
```sml
container(padding=14, radius=12) {
  heading("Creator Demo Reel", level=2)
  image("https://cdn.example.com/banner.webp", width="100%", alt="Workshop Banner")
  video("https://cdn.example.com/demo.mp4", controls=true, autoplay=false, title="Course Preview")
  audio("https://cdn.example.com/audio.mp3", controls=true, title="Community Intro")
  button("Open Classroom", url="/courses")
}
```

## 4. Catalogue Module Functions
```sml
container(padding=14) {
  alertCard(title="Maintenance Notice", description="Daily SkillCoin streaks reset at 00:00 UTC.", color="#4E5D42")
  spacer(size=10)
  metricStats(total=120, active=42, label="Verified Workshops")
  spacer(size=10)
  timelineList(["List your skill", "Match with a learner", "Earn Atelier XP"])
  spacer(size=10)
  linkLink("Go to Discover", url="/discover")
}
```
