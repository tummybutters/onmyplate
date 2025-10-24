<!-- e5dcfc7f-20dd-4bde-bc95-fa7de8e4d224 b7b95715-8c7c-4408-968a-09b199d6a94c -->
# Priority/Todo Sidebar Implementation

## Overview

Add a persistent right sidebar to project pages with two draggable lists: Priority (premium styling with orange accents) and Todo. Users can drag items between lists and reorder within each list.

## Implementation Steps

### 1. Update Data Types

**File:** `/Users/tommybutcher/onmyplate/components/types.ts`

- Add `PriorityItem` interface (id, text, order, type: 'priority' | 'todo')
- Add `priorities` array to `Project` interface

### 2. Create Priority/Todo Panel Component

**New File:** `/Users/tommybutcher/onmyplate/components/PriorityTodoPanel.tsx`

- Two sections: Priority List (top, premium styling) and Todo List (bottom)
- Priority section: gradient border, orange/coral accents, bolder text
- Drag-and-drop functionality using native HTML5 drag API
- Input form at bottom to add new items (default to Todo)
- Delete button on each item
- Reordering within each list and moving between lists

### 3. Update Project Dashboard Layout

**File:** `/Users/tommybutcher/onmyplate/components/ProjectDashboard.tsx`

- Restructure layout to include right sidebar (fixed width ~300-350px)
- Main content area remains responsive
- Add handlers for priority item CRUD operations
- Pass priority/todo data and handlers to new panel component

### 4. Update Dummy Data

**File:** `/Users/tommybutcher/onmyplate/lib/dummyData.ts`

- Add sample priority and todo items to existing projects

### 5. Styling Details

- Priority list: coral/orange gradient border, elevated shadow, larger text
- Todo list: standard styling consistent with current design
- Smooth drag interactions with visual feedback
- Mobile: collapse sidebar or move below content

### To-dos

- [ ] Add PriorityItem interface and priorities array to Project type
- [ ] Build PriorityTodoPanel component with drag-and-drop functionality
- [ ] Integrate panel into ProjectDashboard with right sidebar layout
- [ ] Add sample priority and todo items to projects