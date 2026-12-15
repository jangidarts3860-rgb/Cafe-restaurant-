# Micro-Copy Formulas & UX Writing Guidelines

> **Module:** `08-ux-writing-v2` & `references/ux-writing`  
> **Purpose:** Structural microcopy formulas for errors, empty states, toasts, buttons, and form validations.

---

## 1. Error Message Formula
Never use generic "Something went wrong". Always use the 3-part microcopy formula:
`[What happened] + [Why it happened] + [How the user can fix it]`

### Examples:
- **Bad:** `Invalid password`
- **Good:** `Password is too short. Passwords must be at least 8 characters long. Please add 2 more characters.`
- **Bad:** `Upload error`
- **Good:** `File size exceeds limit. Images must be under 5MB. Please upload a smaller JPEG or PNG file.`

---

## 2. Empty State Formula
Every empty state MUST provide an action, never a dead end:
`[Icon/Illustration] + [Headline] + [1-Sentence Context] + [Primary Action Button]`

### Examples:
- **Projects Page:**
  - Headline: `No projects found`
  - Context: `You haven't created any projects yet. Start by creating your first AI workflow.`
  - Action: `[+ Create New Project]` button.

---

## 3. Toast Notification Copy Formula
Toasts must be short and action-oriented:
`[Action Verb] + [Noun] + [Optional Action Link]`

### Examples:
- `Changes saved automatically.`
- `Project "Alpha" archived. [Undo]`
- `Link copied to clipboard.`

---

## 4. Button & CTA Action Formulas
Buttons must describe the exact outcome of clicking:
- **Bad:** `Submit`, `Click Here`, `OK`, `Proceed`
- **Good:** `Save Changes`, `Deploy Applet`, `Create Account`, `Delete Workspace`
