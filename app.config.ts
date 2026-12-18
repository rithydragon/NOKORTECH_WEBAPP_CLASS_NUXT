export default defineAppConfig({
  toaster: {
    position: "top-right",
    duration: 5000,
    max: 5,
    expand: true,
  },

  ui: {
    content: true,
    theme: {
      colors: [
        "primary",
        "success",
        "warning",
        "error",
        "info",
        "neutral",
      ],
    },
    toaster: {
      slots: {
        // above RModal (101) and legacy modal (100000)
        viewport: 'r-toaster z-[100001] pointer-events-auto',
      },
    },
    toast: {
      slots: {
        root: 'rounded-2xl p-4 gap-3 color-bg-content shadow-2xl',
        // root: "rounded-xl z-[99999]  p-4 gap-3 color-bg-content rounded-2xl shadow-2xl",
        wrapper: "flex-1 min-w-0 !border-0",
        title: "font-khmer text-sm font-semibold bottom color-text",
        description: "font-khmer text-xs leading-5 sub-text",
        icon: "size-5 shrink-0",
        close: "rounded-md",
        actions: "flex gap-2",
        progress: "h-[5px] bg-primary rounded-full overflow-hidden",
      },
    },
  },
});


// toaster: {
//   position: "top-right",
//   duration: 5000,
//   max: 5,
//   expand: true,
// },

// Available positions include:

// top-right

// top-left

// top-center

// bottom-right

// bottom-left

// bottom-center