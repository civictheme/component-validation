# SDC component API changes: v1.12.2 → v1.13.0

Generated: 2026-05-07T00:57:22.833Z

## Summary

- Components added: **0**
- Components removed: **0**
- Components with API changes: **77**
- Components unchanged: **1**

## 00-base

### DateTime (`datetime`)

Path: `packages/sdc/components/00-base/datetime/datetime.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `end` | `string` → `null|string` | — | — |
| `end_iso` | `string` → `null|string` | — | — |
| `start_iso` | `string` → `null|string` | — | — |

### Grid (`grid`)

Path: `packages/sdc/components/00-base/grid/grid.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Icon (`icon`)

Path: `packages/sdc/components/00-base/icon/icon.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `assets_dir` | `string` → `null|string` | — | — |
| `size` | `string` → `null|string` | — | — |
| `symbol` | `string` → `null|string` | — | — |

### Item List (`item-list`)

Path: `packages/sdc/components/00-base/item-list/item-list.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Layout (`layout`)

Path: `packages/sdc/components/00-base/layout/layout.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Text Icon (`text-icon`)

Path: `packages/sdc/components/00-base/text-icon/text-icon.component.yml`

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `icon` | `string` → `null|string` | — | — |
| `is_external` | `boolean` → `boolean|null` | — | — |
| `is_new_window` | `boolean` → `boolean|null` | — | — |
| `text` | `string` → `null|string` | — | — |

## 01-atoms

### Button (`button`)

Path: `packages/sdc/components/01-atoms/button/button.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `icon` | `string` → `null|string` | — | — |
| `icon_group_disabled` | `boolean` → `boolean|null` | — | — |
| `icon_single_only` | `boolean` → `boolean|null` | — | — |
| `is_disabled` | `boolean` → `boolean|null` | — | — |
| `is_dismissable` | `boolean` → `boolean|null` | — | — |
| `is_external` | `boolean` → `boolean|null` | — | — |
| `is_new_window` | `boolean` → `boolean|null` | — | — |
| `kind` | — | _(none)_ → `button` | — |
| `text` | `string` → `null|string` | — | — |
| `theme` | — | _(none)_ → `light` | — |
| `url` | `string` → `null|string` | — | — |

### Checkbox (`checkbox`)

Path: `packages/sdc/components/01-atoms/checkbox/checkbox.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Chip (`chip`)

Path: `packages/sdc/components/01-atoms/chip/chip.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `is_dismissible` | `boolean` | _(none)_ | — |
| `label` | `string` | _(none)_ | — |
| `url` | `string` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `kind` | — | — | `default`, `input` → `default`, `input`, `link` |

### Content Link (`content-link`)

Path: `packages/sdc/components/01-atoms/content-link/content-link.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Field Description (`field-description`)

Path: `packages/sdc/components/01-atoms/field-description/field-description.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Field Message (`field-message`)

Path: `packages/sdc/components/01-atoms/field-message/field-message.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Fieldset (`fieldset`)

Path: `packages/sdc/components/01-atoms/fieldset/fieldset.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Heading (`heading`)

Path: `packages/sdc/components/01-atoms/heading/heading.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `level` | `string` → `integer|string` | — | `1`, `2`, `3`, `4`, `5`, `6` → `1`, `2`, `3`, `4`, `5`, `6`, `1`, `2`, `3`, `4`, `5`, `6` |

### Iframe (`iframe`)

Path: `packages/sdc/components/01-atoms/iframe/iframe.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `height` | `integer` → `integer|null` | — | — |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |
| `width` | `integer` → `integer|null` | — | — |

### Image (`image`)

Path: `packages/sdc/components/01-atoms/image/image.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `height` | `string` → `integer|null` | — | — |
| `width` | `string` → `integer|null` | — | — |

### Input (`input`)

Path: `packages/sdc/components/01-atoms/input/input.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Label (`label`)

Path: `packages/sdc/components/01-atoms/label/label.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `for` | `string` → `null|string` | — | — |
| `required_text` | `string` → `null|string` | — | — |

### Link (`link`)

Path: `packages/sdc/components/01-atoms/link/link.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `icon` | `string` → `null|string` | — | — |
| `icon_group_disabled` | `boolean` → `boolean|null` | — | — |
| `icon_placement` | `string` → `null|string` | — | `before`, `after` → `before`, `after`, `null` |
| `icon_single_only` | `boolean` → `boolean|null` | — | — |
| `is_active` | `boolean` → `boolean|null` | — | — |
| `is_disabled` | `boolean` → `boolean|null` | — | — |
| `is_external` | `boolean` → `boolean|null` | — | — |
| `is_new_window` | `boolean` → `boolean|null` | — | — |
| `text` | `string` → `null|string` | — | — |
| `theme` | — | _(none)_ → `light` | — |
| `title` | `string` → `null|string` | — | — |
| `url` | `string` → `null|string` | — | — |

### Paragraph (`paragraph`)

Path: `packages/sdc/components/01-atoms/paragraph/paragraph.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `content` | `string` → `null|string` | — | — |
| `no_margin` | `boolean` → `boolean|null` | — | — |

### Popover (`popover`)

Path: `packages/sdc/components/01-atoms/popover/popover.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Radio (`radio`)

Path: `packages/sdc/components/01-atoms/radio/radio.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `value` | `string` → `boolean|string` | — | — |

### Select (`select`)

Path: `packages/sdc/components/01-atoms/select/select.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Table (`table`)

Path: `packages/sdc/components/01-atoms/table/table.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `header_sanitized` | `array` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `caption` | `string` → `null|string` | — | — |
| `is_data_table` | `boolean` → `boolean|null` | — | — |
| `is_striped` | `boolean` → `boolean|null` | — | — |
| `theme` | — | _(none)_ → `light` | — |

### Tag (`tag`)

Path: `packages/sdc/components/01-atoms/tag/tag.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `icon` | `string` → `null|string` | — | — |

### Textarea (`textarea`)

Path: `packages/sdc/components/01-atoms/textarea/textarea.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Textfield (`textfield`)

Path: `packages/sdc/components/01-atoms/textfield/textfield.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Video (`video`)

Path: `packages/sdc/components/01-atoms/video/video.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

## 02-molecules

### Accordion (`accordion`)

Path: `packages/sdc/components/02-molecules/accordion/accordion.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Attachment (`attachment`)

Path: `packages/sdc/components/02-molecules/attachment/attachment.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Back to Top (`back-to-top`)

Path: `packages/sdc/components/02-molecules/back-to-top/back-to-top.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Basic Content (`basic-content`)

Path: `packages/sdc/components/02-molecules/basic-content/basic-content.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Breadcrumb (`breadcrumb`)

Path: `packages/sdc/components/02-molecules/breadcrumb/breadcrumb.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Callout (`callout`)

Path: `packages/sdc/components/02-molecules/callout/callout.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Event Card (`event-card`)

Path: `packages/sdc/components/02-molecules/event-card/event-card.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Fast Fact Card (`fast-fact-card`)

Path: `packages/sdc/components/02-molecules/fast-fact-card/fast-fact-card.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Field (`field`)

Path: `packages/sdc/components/02-molecules/field/field.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Figure (`figure`)

Path: `packages/sdc/components/02-molecules/figure/figure.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `height` | `string` → `integer|null` | — | — |
| `width` | `string` → `integer|null` | — | — |

### Group Filter (`group-filter`)

Path: `packages/sdc/components/02-molecules/group-filter/group-filter.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `selected_clear_link` | `null|object` | _(none)_ | — |
| `selected_filters` | `array` | _(none)_ | — |
| `selected_title` | `string` | `Selected filters:` | — |
| `show_selected_filters` | `boolean` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Inline Filter (`inline-filter`)

Path: `packages/sdc/components/02-molecules/inline-filter/inline-filter.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Logo (`logo`)

Path: `packages/sdc/components/02-molecules/logo/logo.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Map (`map`)

Path: `packages/sdc/components/02-molecules/map/map.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Navigation Card (`navigation-card`)

Path: `packages/sdc/components/02-molecules/navigation-card/navigation-card.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Next Step (`next-step`)

Path: `packages/sdc/components/02-molecules/next-step/next-step.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Pagination (`pagination`)

Path: `packages/sdc/components/02-molecules/pagination/pagination.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Promo Card (`promo-card`)

Path: `packages/sdc/components/02-molecules/promo-card/promo-card.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `subtitle` | `null|string` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Slots removed**

- `subtitle`

### Publication Card (`publication-card`)

Path: `packages/sdc/components/02-molecules/publication-card/publication-card.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `title` | `string` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Slots removed**

- `title`

### Search (`search`)

Path: `packages/sdc/components/02-molecules/search/search.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Service Card (`service-card`)

Path: `packages/sdc/components/02-molecules/service-card/service-card.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Single Filter (`single-filter`)

Path: `packages/sdc/components/02-molecules/single-filter/single-filter.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Snippet (`snippet`)

Path: `packages/sdc/components/02-molecules/snippet/snippet.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `link` | `object` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Slots removed**

- `link`

### Social Links (`social-links`)

Path: `packages/sdc/components/02-molecules/social-links/social-links.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Subject Card (`subject-card`)

Path: `packages/sdc/components/02-molecules/subject-card/subject-card.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Table of Contents (`table-of-contents`)

Path: `packages/sdc/components/02-molecules/table-of-contents/table-of-contents.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Tabs (`tabs`)

Path: `packages/sdc/components/02-molecules/tabs/tabs.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Tag List (`tag-list`)

Path: `packages/sdc/components/02-molecules/tag-list/tag-list.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Tooltip (`tooltip`)

Path: `packages/sdc/components/02-molecules/tooltip/tooltip.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Video Player (`video-player`)

Path: `packages/sdc/components/02-molecules/video-player/video-player.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `transcript_content` | `string` → `null|object` | — | — |
| `transcript_link` | `object` → `null|object` | — | — |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

## 03-organisms

### Alert (`alert`)

Path: `packages/sdc/components/03-organisms/alert/alert.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Banner (`banner`)

Path: `packages/sdc/components/03-organisms/banner/banner.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Campaign (`campaign`)

Path: `packages/sdc/components/03-organisms/campaign/campaign.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `date` | `null|string` | _(none)_ | — |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

**Slots removed**

- `date`

### Footer (`footer`)

Path: `packages/sdc/components/03-organisms/footer/footer.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Header (`header`)

Path: `packages/sdc/components/03-organisms/header/header.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### List (`list`)

Path: `packages/sdc/components/03-organisms/list/list.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Message (`message`)

Path: `packages/sdc/components/03-organisms/message/message.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Mobile Navigation Close (`mobile-navigation-close`)

Path: `packages/sdc/components/03-organisms/mobile-navigation/mobile-navigation-close.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `text` | `string` → `null|string` | — | — |
| `theme` | — | _(none)_ → `light` | — |

### Mobile Navigation Menu (`mobile-navigation-menu`)

Path: `packages/sdc/components/03-organisms/mobile-navigation/mobile-navigation-menu.component.yml`

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `theme` | — | _(none)_ → `light` | — |

### Mobile Navigation Trigger (`mobile-navigation-trigger`)

Path: `packages/sdc/components/03-organisms/mobile-navigation/mobile-navigation-trigger.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Mobile Navigation (`mobile-navigation`)

Path: `packages/sdc/components/03-organisms/mobile-navigation/mobile-navigation.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Navigation (`navigation`)

Path: `packages/sdc/components/03-organisms/navigation/navigation.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Promo (`promo`)

Path: `packages/sdc/components/03-organisms/promo/promo.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Side Navigation (`side-navigation`)

Path: `packages/sdc/components/03-organisms/side-navigation/side-navigation.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Skip Link (`skip-link`)

Path: `packages/sdc/components/03-organisms/skip-link/skip-link.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Slider Slide (`slide`)

Path: `packages/sdc/components/03-organisms/slider/slide.component.yml`

**Props added**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `heading_level` | `number` | _(none)_ | `2`, `3` |

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

### Slider (`slider`)

Path: `packages/sdc/components/03-organisms/slider/slider.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

### Webform (`webform`)

Path: `packages/sdc/components/03-organisms/webform/webform.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |

## 04-templates

### Page Template (`page`)

Path: `packages/sdc/components/04-templates/page/page.component.yml`

**Props removed**

| Name | Previous type |
| --- | --- |
| `attributes` | `Drupal\Core\Template\Attribute` |

**Props changed**

| Name | Type | Default | Enum |
| --- | --- | --- | --- |
| `vertical_spacing` | — | — | `top`, `bottom`, `both` → `top`, `bottom`, `both`, `none` |
