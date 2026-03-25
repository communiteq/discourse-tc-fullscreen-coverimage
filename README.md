# discourse-tc-fullscreen-coverimage

A Discourse theme component that displays a fullscreen cover image over the entire forum on page load.

Originally developed as an April Fools joke ("this site has been seized"), but generic enough for any use case — maintenance notices, splash screens, event announcements, etc.

## How it works

On page load the image is rendered centred on screen, scaled to fill as much of the viewport as possible while preserving its aspect ratio (`object-fit: contain`). The remaining area outside the image is filled with a configurable background colour.

The overlay disappears when **either** condition is met first:

- the configured number of **seconds** has elapsed, or
- the user has clicked the overlay the configured number of **times**.

Set either value to `0` to disable that dismissal method.

## Settings

| Setting | Type | Default | Description |
|---|---|---|---|
| `cover_image` | upload | _(none)_ | The image to display fullscreen |
| `trigger_after` | string | _(none)_ | ISO-8601 UTC datetime after which the overlay activates, e.g. `2026-04-01T08:00:00Z` |
| `display_seconds` | integer | `5` | Seconds before auto-dismiss (`0` = never) |
| `dismiss_on_clicks` | integer | `3` | Clicks required to dismiss (`0` = disabled) |
| `background_color` | string | `#000000` | CSS colour for the area outside the image |

## Cookie behaviour

Once a visitor dismisses the overlay (by timer or clicks), a cookie named `tc_coverimage_seen` is set recording the `trigger_after` value. The overlay will not show again until `trigger_after` is changed to a new value — which resets everyone's seen state and causes it to show again on their next page navigation.

## Example

Set `trigger_after: "2026-04-01T00:00:00Z"`, `display_seconds: 0`, `dismiss_on_clicks: 1` for a single-click April Fools splash that activates at midnight UTC on April 1st and each visitor only sees once.
