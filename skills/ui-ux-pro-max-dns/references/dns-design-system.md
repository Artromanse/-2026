# DNS Design System — Reference

**Стек:** Vue 3 · TypeScript · `@dns-modules/*` · `[data-theme]` theming  
**Бренд:** DNS · Ритейл · Технологичный, динамичный  
**Figma foundations:** `FaxyPYdVx8k2XhFHZQNbfY` (Typography & Colors)  
**Figma components:** `GXLbnnI1UhC0M7hPtR0XZz` (UFO DNSUI Web Library)

---

## Архитектура токенов

Два слоя:
- **Layer 1 — Primitive** (`brand-main`, `gray-900`, …) — числа и hex. В коде **не используются напрямую**.
- **Layer 2 — Semantic** (CSS custom properties `--text-primary`, `--background-secondary`, …) — единственный легальный способ применить цвет, фон, тень.

**Правило**: не использовать прибитые hex-значения. Только `var(--…)`. Если семантического токена нет — спросить; добавить в `tokens.css`; не изобретать hex.

Файлы с токенами в продакшне:
- **CSS vars:** `@use '@styles/tokens' as *;` → `var(--token-name, $scss-fallback)`
- **SCSS fallbacks:** `$text-primary`, `$background-primary` и т.д. (из `tokens.scss`)
- **CDN (prod):** `https://a.dns-shop.ru/design-system/tokens.css`

Загрузка в dev:
```bash
npm run tokens:load   # загружает токены через @dns-modules/css-variables-loader
```

---

## Theming: `[data-theme]`

Два режима: **light** (`:root`) и **dark** (`:root[data-theme=dark]`).

Управление через `@dns-modules/theme`:
```ts
import { useTheme } from '@dns-modules/theme/vue'
const { theme, toggleTheme } = useTheme()
```

Атрибут ставится на `<html>`, сохраняется в `localStorage`.  
Init-скрипт (CDN): `https://a.dns-shop.ru/design-system/init-theme.js`

**Vite auto-inject** (рекомендуется):
```ts
// vite.config.ts
css: {
  preprocessorOptions: {
    scss: { additionalData: '@use "@styles/tokens" as *;' }
  }
}
```

После этого в `.vue` SFC:
```scss
.component {
  color: var(--text-primary, $text-primary);
  background: var(--background-secondary, $background-secondary);
}
```

---

## Цвет — семантические токены

Полный список продакшн-токенов с light / dark значениями. Источник: `tokens.css`.

### Текст

| CSS var | Light | Dark | Назначение |
|---------|-------|------|-----------|
| `--text-primary` | `#333333` | `#ffffff` | Основной текст |
| `--text-secondary` | `#4e4e4e` | `#eeeeee` | Вторичный текст |
| `--text-tertiary` | `#8c8c8c` | `#8c8c8c` | Третичный (подписи) |
| `--text-disabled` | `#afafaf` | `#7d7d7d` | Disabled |
| `--text-primary-inverse` | `#ffffff` | `#ffffff` | Текст на тёмном/акцентном фоне |
| `--text-primary-inverse-2` | `#ffffff` | `#eae8e8` | Текст на градиентном/акцентном фоне |
| `--text-brand` | `#fc8507` | `#fc8507` | Брендовый текст (всегда оранжевый) |
| `--text-brand-hover` | `#ff9741` | `#ff9741` | Hover для бренд-текста |
| `--text-link` | `#007de3` | `#3892f7` | Ссылки |
| `--text-input-default` | `#7d7c7c` | `#7d7c7c` | Placeholder инпута |
| `--text-input-disabled` | `#a7a5a5` | `#434242` | Disabled инпут текст |
| `--text-success` | `#30b25d` | `#33c165` | Успех |
| `--text-error` | `#ea3025` | `#ff9090` | Ошибка |
| `--text-warning` | `#f3b71d` | `#e8b427` | Предупреждение |
| `--text-info` | `#449aff` | `#6ca4ee` | Информация |
| `--text-contrast` | `#ffffff` | `#ffffff` | Максимальный контраст (всегда белый) |
| `--text-warning-inverse` | `#333333` | `#333333` | Текст поверх warning-фона |

### Фон

| CSS var | Light | Dark | Назначение |
|---------|-------|------|-----------|
| `--background-primary` | `#f7f7f7` | `#1f2020` | Фон страницы (surface-subtle) |
| `--background-secondary` | `#ffffff` | `#181717` | Фон карточек/инпутов (surface-default) |
| `--background-tertiary` | `#eeeeee` | `#333333` | Skeleton, пустые состояния (surface-muted) |
| `--background-disabled` | `#f2f2f2` | `#252525` | Disabled-поверхности |
| `--background-primary-inverse` | `#333333` | `#333333` | Тёмный фон (всегда) |
| `--background-brand-main` | `#ffa319` | `#ffa319` | Бренд-оранжевый фон (всегда) |
| `--background-brand-dark` | `#fc8507` | `#fd8c0b` | Тёмный оранжевый фон |
| `--background-skeleton` | `rgba(0,0,0,0.04)` | `#434242` | Skeleton-лоадер |
| `--background-info-main` | `#449aff` | `#449aff` | Информационный фон |
| `--background-info-light` | `#e9f6fc` | `#00315e` | Лёгкий информационный фон |
| `--background-success-main` | `#41d172` | `#41d172` | Успешный фон |
| `--background-success-light` | `#ebffed` | `rgba(13,48,25,0.32)` | Лёгкий успешный фон |
| `--background-error-main` | `#ff5c52` | `#ff5c52` | Фон ошибки |
| `--background-error-light` | `#ffefef` | `#3e1b1b` | Лёгкий фон ошибки |
| `--background-warning-main` | `#ffc93d` | `#ffc93d` | Фон предупреждения |
| `--background-warning-light` | `#fff7da` | `#2a1e00` | Лёгкий фон предупреждения |
| `--background-tab-hover` | `rgba(0,0,0,0.1)` | `rgba(0,0,0,0.1)` | Hover вкладки |
| `--background-tab-fill-default` | `#f0f0f0` | `#282829` | Заливка вкладки по умолчанию |
| `--background-tab-fill-active` | `#ffffff` | `#3d3d3e` | Заливка активной вкладки |
| `--background-tab-bg` | `rgba(0,0,0,0.04)` | `rgba(255,255,255,0.04)` | Подложка таббара |
| `--background-input-gray-default` | `#f7f7f7` | `#1f2020` | Инпут серый (default) |
| `--background-input-gray-hover` | `#eeeeee` | `#252525` | Инпут серый (hover) |
| `--background-input-gray-disabled` | `#f2f2f2` | `#353535` | Инпут серый (disabled) |
| `--background-input-white-default` | `#ffffff` | `#1c1c1c` | Инпут белый (default) |
| `--background-white-transparency` | `rgba(255,255,255,0.8)` | `rgba(255,255,255,0.8)` | Полупрозрачный белый |
| `--background-bonus-progress` | `#7c4cff` | `#733aff` | Прогресс бонусов (фиолетовый) |

### Иконки

| CSS var | Light | Dark | Назначение |
|---------|-------|------|-----------|
| `--icon-primary` | `#a7a5a5` | `#a7a5a5` | Нейтральная иконка (всегда серая) |
| `--icon-primary-inverse` | `#ffffff` | `#ffffff` | Иконка на тёмном фоне |
| `--icon-secondary` | `#bbbbbb` | `#333333` | Вторичная иконка |
| `--icon-disabled` | `#d2d1d1` | `#696868` | Disabled иконка |
| `--icon-selected` | `#333333` | `#f2f2f2` | Выбранная иконка |
| `--icon-hover` | `#919090` | `#f2f2f2` | Hover иконка |
| `--icon-brand-main` | `#ffa319` | `#ffa319` | Бренд иконка (светло-оранжевая) |
| `--icon-brand-dark` | `#fc8507` | `#fd8c0b` | Бренд иконка (тёмно-оранжевая) |
| `--icon-link` | `#007de3` | `#007de3` | Иконка-ссылка |
| `--icon-success-dark` | `#30b25d` | `#33c165` | Успех |
| `--icon-error` | `#ff5c52` | `#ff9090` | Ошибка |
| `--icon-inverse` | `#333333` | `#f2f2f2` | Инвертированная |
| `--icon-warning` | `#ffc93d` | `#ffc93d` | Предупреждение |
| `--icon-info-main` | `#449aff` | `#449aff` | Информация |
| `--icon-info-orange` | `#fc8507` | `#fc8507` | Оранжевая info |
| `--icon-info-purple` | `#733aff` | `#733aff` | Фиолетовая info |
| `--icon-info-green` | `#004d2c` | `#33c165` | Зелёная info |
| `--icon-bonus-testimonial` | `#7c4cff` | `#733aff` | Бонусная иконка |

### Кнопки и контролы

| CSS var | Light / invariant | Dark | Назначение |
|---------|-------|------|-----------|
| `--button-start` | `#fc8507` | `#fc8507` | Начало градиента primary-кнопки |
| `--button-end` | `#ffa218` | `#ffa218` | Конец градиента primary-кнопки |
| `--controls-selected` | `#fc8507` | `#fc8507` | Выбранный контрол (чекбокс, радио) |
| `--controls-hover-orange` | `#ff9741` | `#ff9741` | Hover оранжевого контрола |
| `--controls-hover-gray` | `#eae8e8` | `#7d7c7c` | Hover серого контрола |
| `--controls-default-white` | `#ffffff` | `#1f2020` | Контрол белый |
| `--controls-default-gray` | `#d2d1d1` | `#4e4e4e` | Контрол серый |
| `--controls-disabled` | `#eae8e8` | `#1f2020` | Disabled контрол |
| `--controls-icon-selected` | `#ffffff` | `#eae8e8` | Иконка выбранного контрола |
| `--controls-icon-disabled` | `#d2d1d1` | `#434242` | Иконка disabled контрола |
| `--controls-bonus-purple` | `#7c4cff` | `#733aff` | Бонусный контрол |
| `--background-switch-bg` | `#d9d9d9` | `#5a5a5e` | Фон свитча |
| `--background-switch-circle-disabled` | `#afafaf` | `#7d7d7d` | Кружок disabled свитча |

### Обводки / stroke

| CSS var | Light | Dark | Назначение |
|---------|-------|------|-----------|
| `--stroke-border` | `#d9d9d9` | `#5a5a5e` | Стандартный border (карточки, инпуты) |
| `--stroke-border-light` | `#eeeeee` | `#303030` | Лёгкий border |
| `--stroke-border-dark` | `#434242` | `#696868` | Тёмный border |
| `--stroke-border-hover` | `#afafaf` | `#7d7d7d` | Hover border |
| `--stroke-border-brand` | `#fc8507` | `#fd8c0b` | Бренд border |
| `--stroke-border-error` | `#ff5c52` | `#bb4242` | Ошибка border |
| `--stroke-border-pressed` | `#90beff` | `#90beff` | Нажатый border |
| `--stroke-border-bg` | `#ffffff` | `#1c1c1e` | Border-фон |
| `--stroke-border-status-success` | `#00a661` | `#00a661` | Успех border |
| `--stroke-border-status-comleted` | `#865dff` | `#865dff` | Завершён border |
| `--stroke-border-info` | `#449aff` | `#449aff` | Информация border |
| `--stroke-divider-light` | `#eae8e8` | `#1f2020` | Лёгкий разделитель |
| `--stroke-divider-dark` | `#bbbbbb` | `#333333` | Тёмный разделитель |
| `--stroke-divider-footer` | `#4e4e4e` | `#333333` | Разделитель футера |
| `--stroke-border-indicator-white` | `#ffffff` | `#303030` | Индикатор белый |
| `--stroke-border-indicator-gray` | `#f7f7f7` | `#303030` | Индикатор серый |
| `--stroke-border-transparency` | `rgba(238,238,238,0.9)` | `#1c1c1e` | Прозрачный border |

### Эффекты / тени

| CSS var | Значение (invariant/light) | Dark | Назначение |
|---------|---------------------------|------|-----------|
| `--effects-overlay-modal-dark` | `rgba(0,0,0,0.4)` | `rgba(0,0,0,0.4)` | Оверлей модалки (тёмный) |
| `--effects-overlay-modal-light` | `rgba(255,255,255,0.24)` | `rgba(255,255,255,0.12)` | Оверлей модалки (светлый) |
| `--effects-shadow-plate-floating-shadow` | `rgba(0,0,0,0.12)` | — | Тень `plate-floating` |
| `--effects-shadow-plate-2-first` | `rgba(0,0,0,0.4)` | — | Тень plate-2 |
| `--effects-button-orange-shadow-20` | `rgba(252,133,7,0.2)` | — | Focus-кольцо оранжевой кнопки |
| `--effects-button-gray-shadow-6` | `rgba(0,0,0,0.06)` | — | Focus-кольцо серой кнопки |
| `--effects-button-white-shadow-4` | `rgba(0,0,0,0.04)` | — | Focus-кольцо белой кнопки |
| `--effects-button-blue-shadow-18` | `rgba(0,125,227,0.18)` | — | Focus-кольцо синей кнопки |
| `--effects-button-red-shadow-20` | `rgba(255,92,82,0.2)` | — | Focus-кольцо красной кнопки |
| `--effects-bottom-navigation-15` | `rgba(0,0,0,0.15)` | `rgba(0,0,0,0.4)` | Тень bottom-nav |
| `--effects-header-scroll-15` | `rgba(0,0,0,0.15)` | `rgba(0,0,0,0.4)` | Тень header при скролле |

---

## Типографика

**Шрифт:** PT Sans (Regular 400, Bold 700). Кириллица, латиница. Загружается через `@dns-modules/font-pt-sans`.

Letter-spacing во всех стилях = 0.

### Стили типографики — 22 стиля

| Стиль Figma | weight | px | line-height | Применение |
|-------------|--------|----|-------------|-----------|
| `Displays/xl` | Bold 700 | 56px | 130% | Главный hero |
| `Displays/md` | Bold 700 | 44px | 130% | Маркетинговые блоки |
| `Displays/sm` | Bold 700 | 40px | 130% | Маркетинговые блоки |
| `desktop/h1` | Bold 700 | 32px | 130% | H1 страницы |
| `desktop/h2` | Bold 700 | 24px | 130% | H2 / секции |
| `desktop/h3` | Bold 700 | 20px | 130% | H3 / подсекции |
| `desktop/h4` | Bold 700 | 18px | 130% | H4 / карточки |
| `desktop/h5` | Bold 700 | 16px | 130% | H5 / подзаголовки |
| `desktop/h6` | Bold 700 | 14px | 130% | H6 / мелкие |
| `mobile/h1` | Bold 700 | 24px | 130% | Mobile H1 |
| `mobile/h2` | Bold 700 | 22px | 130% | Mobile H2 |
| `mobile/h3` | Bold 700 | 20px | 130% | Mobile H3 |
| `mobile/h4` | Bold 700 | 18px | 130% | Mobile H4 |
| `mobile/h5` | Bold 700 | 16px | 130% | Mobile H5 |
| `mobile/h6` | Bold 700 | 14px | 130% | Mobile H6 |
| `Body/Paragraph (18px)` | Regular 400 | 18px | 130% | Большой body |
| `Body/Paragraph (16px)` | Regular 400 | 16px | **140%** | Основной body ⚠️ единственное исключение |
| `Body/Paragraph (14px)` | Regular 400 | 14px | 130% | Малый body |
| `Body/Paragraph (12px)` | Regular 400 | 12px | 130% | Минимальный body |
| `Caption/Regular (10px)` | Regular 400 | 10px | 120% | Caption |
| `Caption/Regular (12px)` | Regular 400 | 12px | 130% | Caption средний |
| `Caption/Bold 12px` | Bold 700 | 12px | 130% | Caption акцентный |

### Шкала типографики — `--num-*-{desktop|mobile|tco}` (rem)

| Token | Desktop | Mobile | TCO |
|-------|---------|--------|-----|
| `--num-100-*` | 0.75rem (12px) | 0.75rem | 1.125rem |
| `--num-200-*` | 0.875rem (14px) | 0.875rem | 1.3125rem |
| `--num-300-*` | 1rem (16px) | 1rem | 1.5rem |
| `--num-400-*` | 1.125rem (18px) | 1.125rem | 1.6875rem |
| `--num-500-*` | 1.25rem (20px) | 1.25rem | 1.875rem |
| `--num-600-*` | 1.5rem (24px) | 1.375rem | 2.0625rem |
| `--num-700-*` | 2.5rem (40px) | 1.375rem | 2.0625rem |
| `--num-800-*` | 2.75rem (44px) | 1.5rem | 2.25rem |
| `--num-900-*` | 3.5rem (56px) | 1.5rem | 2.25rem |

> `font-sizes-*` токены равны `0rem` — плейсхолдеры, заполняемые через `@dns-modules/css-variables-loader` при сборке. Для размеров использовать `--num-*` шкалу.

### Миксины типографики (`@dns-modules/common-scss`)

> Пакет `@dns-modules/common-scss` содержит типографические SCSS-миксины (`@mixin text-h1`, `@include text-body-16` и т.п.), но исходники не включены в локальный слепок `codebase/`. Использовать миксины из импортируемого пакета в рабочем проекте. При отсутствии пакета применять ручное CSS по таблице выше.

Паттерн использования миксинов (когда пакет доступен):
```scss
@use '@dns-modules/common-scss' as *;

.title {
  @include text-desktop-h1;
  color: var(--text-primary, $text-primary);
}
```

---

## Отступы (spacing)

**Семантические отступы** — именованные смысловые значения:

| CSS var | SCSS var | px | Назначение |
|---------|----------|----|-----------|
| `--spaces-semantic-tiny-4px` | `$spaces-semantic-tiny-4px` | 4px | Минимальный отступ |
| `--spaces-semantic-small-8px` | `$spaces-semantic-small-8px` | 8px | Маленький |
| `--spaces-semantic-medium-12px` | `$spaces-semantic-medium-12px` | 12px | Средний |
| `--spaces-semantic-large-16px` | `$spaces-semantic-large-16px` | 16px | Большой (стандартный) |
| `--spaces-semantic-xl-20px` | `$spaces-semantic-xl-20px` | 20px | XL |
| `--spaces-semantic-xxl-24px` | `$spaces-semantic-xxl-24px` | 24px | XXL |
| `--spaces-semantic-xxxl-28px` | `$spaces-semantic-xxxl-28px` | 28px | XXXL |
| `--spaces-semantic-4xl-32px` | `$spaces-semantic-4xl-32px` | 32px | 4XL |
| `--spaces-semantic-5xl-40px` | `$spaces-semantic-5xl-40px` | 40px | 5XL |
| `--spaces-semantic-6xl-60px` | `$spaces-semantic-6xl-60px` | 60px | 6XL |
| `--spaces-semantic-huge-100px` | `$spaces-semantic-huge-100px` | 100px | Huge |
| `--spaces-semantic-extra-huge-120px` | `$spaces-semantic-extra-huge-120px` | 120px | Extra Huge |
| `--spaces-semantic-content-margin-270px` | `$spaces-semantic-content-margin-270px` | 270px | Margin контента |

**Статические отступы** (безымянные, px-значение = имя): `--spaces-static-4` … `--spaces-static-270`

**Legacy алиасы** (совместимость): `--xs-4px`, `--sm-8px`, `--md-12px`, `--lg-16px`, `--xl-20px`

**Числовая шкала** `--num-0` … `--num-3200` (для размеров, ширин, высот):
```
0, 1, 2, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100, 120, 270, 320, 360, 480, 600, 1200
```

---

## Эффекты — 17 стилей теней

CSS-реализация стилей для использования в коде:

### Elevation / Plate

```css
/* plate — базовая карточка */
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.10);

/* plate-floating — модалки, дропдауны, попапы */
box-shadow: 0 3px 12px var(--effects-shadow-plate-floating-shadow);
/* → rgba(0,0,0,0.12) */

/* plate-floating-light — тултипы, лёгкие плавающие */
box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);
```

### Dividers

```css
/* divider/bottom — граница снизу (header, список) */
box-shadow: 0 1px 0 #eeeeee;

/* divider/top — граница сверху (bottom sheet, footer) */
box-shadow: 0 -1px 0 #eeeeee;

/* divider/top bottom — сверху и снизу */
box-shadow: 0 1px 0 #eeeeee, 0 -1px 0 #eeeeee;
```

### Navigation

```css
/* bottom navigation */
box-shadow: 0 -1px 8px var(--effects-bottom-navigation-15);
/* light: rgba(0,0,0,0.15); dark: rgba(0,0,0,0.4) */

/* header-scroll */
box-shadow: 0 1px 8px var(--effects-header-scroll-15);
/* light: rgba(0,0,0,0.15); dark: rgba(0,0,0,0.4) */
```

### Tab

```css
/* Tab-active */
box-shadow: 0 0 10px rgba(0, 0, 0, 0.12);
```

### Button States — Focus rings (DROP_SHADOW с spread)

```css
/* orange: --effects-button-orange-shadow-20 */
box-shadow: 0 0 0 3px var(--effects-button-orange-shadow-20);

/* gray: --effects-button-gray-shadow-6 */
box-shadow: 0 0 0 3px var(--effects-button-gray-shadow-6);

/* white: --effects-button-white-shadow-4 */
box-shadow: 0 0 0 3px var(--effects-button-white-shadow-4);

/* blue: --effects-button-blue-shadow-18 */
box-shadow: 0 0 0 3px var(--effects-button-blue-shadow-18);

/* red: --effects-button-red-shadow-20 */
box-shadow: 0 0 0 3px var(--effects-button-red-shadow-20);
```

### Button Hover (INNER_SHADOW)

```css
/* gray hover */
box-shadow: inset 0 0 0 50px rgba(0, 0, 0, 0.04);

/* blue hover */
box-shadow: inset 0 100px 0 rgba(0, 0, 0, 0.04);

/* red hover */
box-shadow: inset 0 100px 0 rgba(255, 255, 255, 0.04);
```

---

## Шпаргалка: типичные места → токены

| Место в UI | Токен(ы) |
|------------|---------|
| Фон страницы | `var(--background-primary)` |
| Фон карточки / модалки / инпута | `var(--background-secondary)` |
| Фон пустых состояний / skeleton | `var(--background-tertiary)` |
| Primary-кнопка (градиент) | `background: linear-gradient(to right, var(--button-start), var(--button-end))` |
| Текст кнопки | `var(--text-primary-inverse)` |
| Основной текст H1-H6 | `var(--text-primary)` |
| Основной body-текст (16px) | `var(--text-primary)`, стиль `Body/Paragraph (16px)` |
| Muted-подпись | `var(--text-tertiary)` или `var(--text-secondary)` |
| Placeholder инпута | `var(--text-input-default)` |
| Ссылка | `var(--text-link)` |
| Тег / бейдж оранжевый | `background: var(--background-brand-dark)`, `color: var(--text-primary-inverse)` |
| Оранжевый акцент (иконка, check) | `var(--controls-selected)` или `var(--icon-brand-dark)` |
| Border карточки / инпута | `var(--stroke-border)` |
| Hover border | `var(--stroke-border-hover)` |
| Error border | `var(--stroke-border-error)` |
| Разделитель секций | `box-shadow: 0 1px 0 #eeeeee` (divider/bottom) |
| Карточка с тенью | `box-shadow: 0 1px 2px rgba(0,0,0,0.10)` (plate) |
| Плавающий элемент | `box-shadow: 0 3px 12px var(--effects-shadow-plate-floating-shadow)` |
| Оверлей модалки | `background: var(--effects-overlay-modal-dark)` |
| Header при скролле | `box-shadow: 0 1px 8px var(--effects-header-scroll-15)` |
| Skeleton | `background: var(--background-skeleton)` |
| Focus ring оранжевой кнопки | `box-shadow: 0 0 0 3px var(--effects-button-orange-shadow-20)` |

---

## Компоненты `@dns-modules/*`

Перед созданием нового компонента **обязательно проверить**, есть ли готовый:

### Documented (в этом DS-зеркале)

| Компонент | Пакет | Figma |
|-----------|-------|-------|
| Search Input | `@dns-modules/search-input` | `MXq95WXnCUbjWLNcchjNFi` |
| Alert | `@dns-modules/alert` | `vnEThblkF9bjoyvHZ1MtOL` |
| Snackbar | `@dns-modules/snackbar` | `askZR374autuYXAu6lBu6U` |

### Full catalogue (Storybook категории)

| Категория | Компоненты |
|-----------|-----------|
| Actions | `base-ui-button`, toggle |
| Disclosure | collapse, spoiler, show-more |
| Form | inputs, selects, checkboxes, date-picker, range, search-input, textarea |
| Icons | dns icon-font |
| Information | alert, wobbler, timeline |
| Layout | list-row |
| Navigation | tab, pagination, breadcrumbs, base-link |
| Overlays | modal, popover, bottom-sheet, tooltip |
| Sliders | — |

---

## Правила и анти-паттерны

### Разрешено

- `var(--text-primary, $text-primary)` — CSS var с SCSS fallback
- `@include text-desktop-h1` — типографический миксин (из `@dns-modules/common-scss`)
- Использовать `@dns-modules/*` компоненты как есть
- `[data-theme=dark]` для dark mode (никогда не проверять `prefers-color-scheme` напрямую)

### Запрещено

- Прибитые hex (`color: #333333`) — только через `var(--…)`
- Прибитые font-size px/rem без использования `--num-*` шкалы
- Собственный `border-radius` без основания из Figma (нет radii-токенов — уточнять в component docs)
- `prefers-color-scheme` без привязки к `[data-theme]`
- Создавать UI-компоненты, если в `@dns-modules/*` есть подходящий

### Когда токена нет

1. Проверить production `tokens.css` — он богаче Figma-документации
2. Проверить component docs в `02-design-system/components/{name}/`
3. Посмотреть в рабочем проекте его собственный SCSS (private tokens)
4. Только тогда предложить новый токен

---

## Загрузка и использование в проекте

```bash
# Установка пакетов DS
npm install @dns-modules/theme @dns-modules/font-pt-sans @dns-modules/common-scss

# Загрузка токенов (dev)
npm run tokens:load   # → обновляет tokens.css + tokens.scss
```

```ts
// vite.config.ts
export default defineConfig({
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: '@use "@styles/tokens" as *;'
      }
    }
  }
})
```

```ts
// main.ts
import '@dns-modules/font-pt-sans/font-pt-sans.scss'
import './assets/design-tokens/tokens.css'
```

```vue
<!-- Component.vue -->
<template>
  <div class="card">...</div>
</template>

<style lang="scss" scoped>
.card {
  background: var(--background-secondary, $background-secondary);
  border: 1px solid var(--stroke-border, $stroke-border);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.10); // plate
  color: var(--text-primary, $text-primary);
}
</style>
```
