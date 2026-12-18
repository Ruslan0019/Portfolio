/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",

    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontSize: {
        "45px": "45px",
      },
      fontFamily: {
        myfont: [
          "Avenir-Regular",
          "MAZIUS-Italic",
          "NeutralFace-Bold",
          "sans-serif",
        ],
        sans: ["Avenir-Regular", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["MAZIUS-Italic", "Georgia", "serif"],
        "Avenir-Regular": ["Avenir-Regular", "ui-sans-serif", "system-ui"],
        "MAZIUS-Italic": ["MAZIUS-Italic", "Georgia", "serif"],
        "NeutralFace-Bold": ["NeutralFace-Bold", "ui-sans-serif", "system-ui"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      padding: {
        165: "165px",
      },

      screens: {
        md: "744px",
        lg: "1065px",
        xl: "1440px",
      },
      spacing: {
        "100px": "100px",
        "292px": "292px",
        "302px": "302px",
        "327px": "327px",
        "372px": "372px",
        "488px": "488px",
        "520px": "520px",
        "540px": "540px",
        "550px": "550px",
        "640px": "640px",
        "689px": "689px",
        "720px": "720px",
        "804px": "804px",
        "920px": "920px",
        "960px": "960px",
        "1110px": "1110px",
      },
      colors: {
        darkGray: "#242323",
        border: "#363636",
        get: "#2F3634",
        textIcon: "#D1D5DB",
        text: "#F5F5F0",
        ink: "#121715",
        surface: "#19211E",
        surfaceRaised: "#202B27",
        line: "#2E3A35",
        muted: "#99A8A2",
        accent: "#9FD8B8",
      },
    },
  },

  plugins: [],
};
