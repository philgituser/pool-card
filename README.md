# Pool Card

A compact Home Assistant dashboard card with water temperature and a one-tap filter switch over the pool illustration or an optional camera feed. Today's runtime and energy usage appear when their readings are available. Tap a reading to open its entity history and details.

## Install from Home Assistant Marketplace

1. Open **Settings → Marketplace → Add from link** and enter `https://github.com/philgituser/pool-card`.
2. Choose **Dashboard** if prompted, then open **Pool Card** and select **Install**. Refresh Home Assistant when it finishes. [Adding a custom repository](https://www.home-assistant.io/integrations/marketplace/#custom-repositories)

If you had added the `/local/pool-card/pool-card.js` resource manually, remove that entry once the Marketplace registers the new resource. Your existing card can use its saved entity settings.

## Manual installation

1. Clone this repository and copy the three files from `dist/` into Home Assistant's `/config/www/pool-card/`. If you have `pool-card.zip`, extract its `pool-card` folder into `/config/www/` instead. If you just created `www`, restart Home Assistant once. [Serving local files](https://contributors.home-assistant.io/frontend/custom-ui/resources/#serve-the-file)
2. In **Settings → Dashboards → ⋮ → Resources**, add `/local/pool-card/pool-card.js?v=3` as a **JavaScript module**, then refresh Home Assistant. Enable **Advanced mode** in your user profile if Resources is hidden. [Registering dashboard resources](https://contributors.home-assistant.io/frontend/custom-ui/resources/#register-it)

## Add the card

Edit the dashboard, choose **Add card → By card**, and search for **Pool Card**. Select your entities in the visual editor.

| Field | Entity to select |
| --- | --- |
| Pool temperature | The pool's water temperature sensor |
| Pool filter switch | The `switch` entity that directly controls the pool filter |
| Filter runtime today | Optional duration sensor that reports how long the filter has been on since midnight |
| Filter energy today | Optional daily energy sensor dedicated to the filter |
| Pool camera | Optional `camera` entity to use for the background |

On the card, **On** and **Off** follow the switch state reported by Home Assistant. Tap the filter switch over the image to change it. Energy is displayed in kWh, including when the daily sensor reports Wh. Runtime and energy are shown only when their respective sensors provide valid readings. A valid zero is displayed.

The optional camera uses Home Assistant's built-in picture-entity card and requests a live view when the camera supports streaming. The pool illustration appears if no camera is selected or if the camera entity is unavailable. [Home Assistant camera display](https://www.home-assistant.io/dashboards/picture-entity/)

## Create a daily runtime helper

In **Settings → Devices & services → Helpers → Create helper → History Stats**, name it **Pool filter runtime today**. Set **Entity** to the same pool filter switch, **State** to `on`, and **Type** to `time`. Use `{{ today_at('00:00') }}` for **Start** and `{{ now() }}` for **End**. Home Assistant uses its configured time zone. The switch needs to be included in Recorder. [History Stats setup and examples](https://www.home-assistant.io/integrations/history_stats/)

## Add optional daily energy

If your filter already has a daily energy sensor, select it directly. If it has a cumulative energy sensor, create a **Utility Meter** helper with that sensor as its source and **Daily** as its cycle. The first day can be partial. [Utility Meter setup](https://www.home-assistant.io/integrations/utility_meter/)

If a dedicated meter reports only live watts, create an **Integral** helper with **Left** integration, **k** metric prefix, and **Hours** as the integration time unit. Then use its kWh output as the source of the daily Utility Meter. A shared circuit reading includes the other devices on that circuit. [Integral setup](https://www.home-assistant.io/integrations/integration/)

## Manual card YAML

Replace the example entity IDs with yours. You can omit `runtime_today`, `energy_today`, and `camera` if they are unused.

```yaml
type: custom:pool-card
temperature: sensor.pool_water_temperature
filter: switch.pool_filter
runtime_today: sensor.pool_filter_runtime_today
energy_today: sensor.pool_filter_energy_today
camera: camera.pool
```

## Artwork

[Pool illustration](dist/pool-illustrated.webp) was made with the built-in ImageGen editor using the supplied photo.

> Edit the supplied backyard pool photograph for a Home Assistant dashboard card. Give it a restrained, playful illustrated finish: naturalistic digital painting with delicate illustrated edges, slightly simplified grouped foliage and small, softly drawn, sunlit ripples. Keep it close to the photo, like a gently hand-painted architectural illustration, with real proportions and believable daylight. Match the original front-to-back camera angle and the curved pool footprint, sweeping reddish pavers, cream coping and boulders, dense palms and fence at left, lavender umbrella and railing at the back, and the small blue float. Keep broad calm shaded teal water in the lower left and clear turquoise-green water toward the middle, where the pool is recognisable in a shallow dashboard crop. Preserve the original composition in landscape; retain subtle material textures and shade, without heavy ink outlines, exaggerated shapes, extra subjects, sparkles, text, or UI.
