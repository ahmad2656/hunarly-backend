// Visual styles live in styles/components/_toast.scss.
// Icon colors are set here because react-hot-toast reads them from JS, not CSS.
export const toastOptions = {
  className: "hunarly-toast",
  duration: 3500,
  success: {
    className: "hunarly-toast hunarly-toast--success",
    iconTheme: { primary: "#3DDC97", secondary: "#0F1528" },
  },
  error: {
    className: "hunarly-toast hunarly-toast--error",
    duration: 4500,
    iconTheme: { primary: "#FF6B6B", secondary: "#0F1528" },
  },
};
