---
name: 6-keem.dev
artifact: https://claude.ai/artifact/UaPTkXLpFFKCWiHxeVQXJn
description: "Imported from src/app/globals.css, tailwind.config.ts and src/components/ui"
font:
  sans: Pretendard, sans-serif
  mono: "SFMono-Regular", Menlo, Consolas, "PT Mono", "Liberation Mono", Courier, monospace
color:
  light:
    canvas: "#ffffff"
    surface: "#ffffff"
    chip: "#f4f4f5"
    line: "#e4e4e7"
    primary: "#18181b"
    on_primary: "#ffffff"
    link: "#3182f6"
    ink: "#000000"
    ink_muted: "#71717a"
    danger: "#fecdd3"
    warning: "#fef3c7"
    info: "#e0f2fe"
    on_status: "#000000"
    primary_hover: "#2f2f32"
    success: "#dcfce7"
    scrim: "#000000cc"
  dark:
    canvas: "#000000"
    surface: "#18181b"
    chip: "#27272a"
    line: "#27272a"
    primary: "#ffffff"
    on_primary: "#18181b"
    link: "#4a90ff"
    ink: "#ffffff"
    ink_muted: "#a1a1aa"
    danger: "#7f1d1d"
    warning: "#ca8a04"
    info: "#075985"
    on_status: "#ffffff"
    primary_hover: "#e6e6e6"
    success: "#166534"
    scrim: "#000000cc"
type:
  display: 36/40 800
  heading: 20/28 700
  body_lg: 16/24 400
  body: 14/20 400
  button: 14/20 500
  label: 12/16 400
  label_strong: 12/16 600
space: [4, 8, 12, 16, 24, 32, 40, 60]
radius:
  control: 6
  check: 4
  item: 4
  tooltip: 6
  popover: 6
  card: 12
  dialog: 8
elevation:
  card: 0 1px 3px 0 rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)
  raised: 0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)
  popover: 0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)
  dialog: 0 10px 15px -3px rgba(0,0,0,.1), 0 4px 6px -4px rgba(0,0,0,.1)
motion:
  fast: 150
  normal: 200
  slow: 300
  standard: [0.4, 0, 0.2, 1]
  enter: [0, 0, 0.2, 1]
  exit: [0.4, 0, 1, 1]
size:
  control_sm: 32
  control: 36
  control_lg: 40
focus:
  width: 1
  offset: 0
layer:
  sticky: 20
  dropdown: 50
  overlay: 50
  toast: 100
  tooltip: 50
overlay:
  popover: 288
  dialog_sm: 360
  dialog: 512
  dialog_lg: 640
  drawer: 384
components:
  button-file: GalleryAdmin.tsx (outline button with upload icon)
  headings: src/app/globals.css (prose)
  body-text: @tailwindcss/typography
  lists: @tailwindcss/typography
  blockquote: src/components/mdx/Quotation.tsx
  code: src/components/mdx/CodeBlock
  divider: unsure
  button-primary: src/components/ui/button.tsx
  button-secondary: src/components/ui/button.tsx
  button-ghost: src/components/ui/button.tsx
  button-danger: src/components/ui/button.tsx
  button-link: src/components/ui/button.tsx
  button-sizes: src/components/ui/button.tsx
  icon-button: src/components/ui/button.tsx
  field: src/components/ui/label.tsx
  text-input: src/components/ui/input.tsx
  textarea: src/components/ui/textarea.tsx
  select: src/components/ui/select.tsx
  checkbox: src/components/ui/checkbox.tsx
  radio: src/components/ui/radio-group.tsx
  switch: src/components/ui/switch.tsx
  tag-input: src/components/write/TagInput.tsx
  file-upload: src/components/write/ThumbnailDropzone.tsx
  date-picker: unsure
  top-bar: src/components/nav/Header.tsx
  sidebar-nav: src/components/nav/Sidebar.tsx
  pagination: src/components/post_list/blog/Pagination.tsx
  link: src/components/mdx/Link.tsx
  dialog: src/components/ui/dialog.tsx
  confirm-dialog: unsure
  drawer: src/components/ui/sheet.tsx
  popover: src/components/ui/popover.tsx
  tooltip: src/components/ui/tooltip.tsx
  dropdown: src/components/ui/dropdown-menu.tsx
  toast: sonner, src/components/ui/toast.tsx
  banner: unsure
  inline-message: src/components/mdx/Callout
  progress: src/components/nav/ProgressBar.tsx
  spinner: src/components/common/Spinner.tsx
  badge: src/components/ui/badge.tsx
  tag: unsure
  avatar: src/components/ui/avatar.tsx
  card: src/components/ui/card.tsx
  list: src/components/post_list/blog/ArticleList.tsx
---

# Guidelines
- shadcn/ui (new-york, zinc) on Tailwind v4; icons from lucide.
- Black/white primary actions; Toss blue (`--brand`) for emphasis, category chips and title hover.
- Status colors are fills with a black (light) or white (dark) label.
- Theme follows the system, with a light/dark toggle.
- Text is Pretendard; post body uses `@tailwindcss/typography`.
- Inline editing (`components/admin/EditableText.tsx`): in edit mode text gets a 1px `primary` 30% outline (amber when changed), 2px offset, `radius.check`; empty fields show the label in italic `ink_muted`. Click turns it into an input.
- Admin buttons are outline style: transparent fill, 1px `line` border.
