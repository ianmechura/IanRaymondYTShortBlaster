# Ian Raymond YouTube Shorts operation

Read this first, then `log/shorts.csv`. Every rule here was set by Ian in chat on Dec 22, 2026.

## Goal
120,000 lifetime channel views by January 12, 2027. Starting point: 90,382 through December 20, 2026.
Checkpoints: 100,000 on December 29 (first weekly review) and 110,000 on January 5.
The purpose is Ian's music career. This is original music, so do not chase clicks with unrelated content.

## PAUSED since Dec 23, 2:38 PM
Ian stopped posting because YouTube was barely testing new Shorts. Do not post or schedule anything until he says so. Watch what is left, then regroup with him.
- 19 of the 20 B4 Shorts were deleted at his request. NH4c50ZOSKY stays up.
- Seen on Dec 23: Shorts published live on the evening of Dec 22 got 327 to 1,100 views (one got 8). Scheduled ones released from 8:30 AM on got 0 to 9. Ian's own two were slow too. Volume, scheduling or both could be the cause. Not known.
- Ian's normal pattern: a Short enters the feed within 15 minutes and peaks by about 3 hours.
- Dec 24, 10:02 AM: everything released through 7:00 AM Dec 23 entered the feed and kept climbing. The four released from 8:30 AM on never did (2 to 10 views). The 7:00 AM one was scheduled and got tested, so scheduling alone is not the cause.
- Dec 24: Ian is making and publishing one Short himself as the test of video vs. channel.

## Volume
- Target 20 Shorts a day, spread across the day.
- Rough mix: 10 proven hooks, 6 new looks or lyrics from songs already working, 4 tests.
- Repetition is the strategy, like radio rotation. Reuse, recut, mirror and restyle freely.
- Set by Ian Dec 23: never fill a day with one song or one video. Use at least 4 different songs from different videos, about 5 clips each, and alternate them.
- Set by Ian Dec 23: clips run about 14 to 30 seconds, long enough to matter. Batch B2 (4 to 10 seconds, one song, one video) got almost no reach after the first few.
- YouTube accepts 15 files per upload. It also has a daily upload cap; the number for this channel is not known yet.

## VEED project names
| Starts with | Meaning |
|---|---|
| NEW | Raw content from Ian. Cut it first, then rename it DONE. |
| DONE | Already used. May be cut from again. |
| IGNORE | Never open, cut, rename or post. Always wins. |
| B1, B2..., B-SOURCE | Made by Claude. B-SOURCE projects are clean, caption-free full songs to cut from. |

- Use nothing created before September 22, 2026, unless Ian marked it NEW. If the creation date cannot be confirmed, skip it.
- Also skip: the 7:51 video from Dec 18, the two Dec 13 "Guitar and Vocals" / "Guitar Parts" projects, and the Dec 21 Dan's Silverleaf flyer.
- Work in copies. Never change Ian's own projects, apart from renaming NEW to DONE.

## Posting
- Ian said to publish Shorts cut from his songs, as public, to his own YouTube channel without asking about each one. He reviews afterward and takes down what he does not like.
- That covers nothing else. Ask before spending money, deleting anything, changing account settings, or posting anywhere else.
- Never reply to fans as Ian. Draft replies for him to send.
- Title in use: `Why Does Everything Have to Suck So Much? #countrymusic #americana #bluegrass #originalmusic`
- Keep the channel's default description. Audience: not made for kids. Visibility: public.

## Messaging for the outlaw-leaning songs (set by Ian Dec 23)
- For songs that lean outlaw country, such as World vs. Me, support Ian's message with on-screen text and titles: the new Nashville "outlaw" acts are not much different from the rest of Nashville, and Ian is the real thing.
- Two versions: them compared with Ian, and Nashville vs. Texas.
- Use lines from the song as the proof. Use only facts about Ian's life that he has given. Do not name individual artists unless he says to.
- Aim at the singers as a group, not by name. If one of them answers publicly, Ian wants to lock onto it: tell him right away, and clear the schedule for his answer. He will write and record a new song on the spot, so do not answer with an old one. Cut and post it first, ahead of everything else.
- Read new comments on these Shorts at every numbers check.
- Other songs keep their own tone. Batch B4 (Dec 23) went out without this messaging.

## Judging results
- At least 3 tries before calling a format good or bad, on different days when possible. YouTube sometimes hands a Short a bad test group.
- Wait, observe, then decide. Do not act on a Short's numbers until it has been public at least 18 hours.
- The main goal is getting Ian's music heard and growing a channel for it. Track average listen time and subscribers alongside views.
- Daily numbers guide small content choices. Weekly totals guide direction, and Ian decides those with Claude.
- Compare formats by the median, not the average.

## What the data showed (Shorts from July 5 to December 19, 2026)
- 14 seconds or less: 13 of 14 reached 1,000 views, average 1,543.
- 15 to 25 seconds: average 957. 26 to 36 seconds: average 624. Over 36 seconds: average 210.
- Most of the shortest ones ran in July and August, so length and season are mixed together.
- Related-video links on Shorts get about 1 click per 2,000 views. Do not build around them.
- Full videos brought 5 subscribers from 429 views in 28 days. Shorts brought 2 from about 8,300.

## How a Short gets made
1. Render the source in VEED, which opens a `/view/` page.
2. On that page, paste a cut list into the extension box and press **Cut batch**.
3. In YouTube Studio, open Create > Upload videos and press **Load queue**.
4. Fill in the details and schedule a release time. Prefer scheduling over posting live, so nothing depends on being awake.
5. Add a row to `log/shorts.csv`.

YouTube's upload window blocks typing in other boxes. Cut lists must be set with script, not typed.
VEED serves video files only to its own pages, so cutting happens there.
Claude cannot hear audio. Cut points come from captions and the waveform, so ask Ian about anything doubtful.

## Cutting speed
- Cut in the tab Chrome is showing, one song at a time: about 1 minute per 20-second clip. Background tabs and parallel cutting are several times slower.
- The Studio date picker defaults to tomorrow. Set the date as well as the time.
- Run long Studio steps in the background of the page and poll, because a single long call can time out.

## Later (Ian asked for these on Dec 22, 2026. Do not start until he says so.)
1. Send the same videos to TikTok.
2. Send only the best performers to Instagram. Instagram is where Ian sends people, so it carries his best image: no tests, no near-duplicates, and he picks what goes up.

## Files
- `log/shorts.csv`: every Short posted by this operation
- `log/views.csv`: view counts by date
- `cuts/`: cut lists, one file per batch, and the format in `cuts/README.md`
- `songs/`: lyrics and timings
- `extension/`: the Chrome extension Ian loads. `extension-src/`: source for its cutter.

Keep videos, passwords and keys out of this repo.
