import "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    default: Palette["primary"];
  }

  interface PaletteOptions {
    default?: PaletteOptions["primary"];
  }

  interface PaletteColor {
    darker?: string;
    lighter?: string;
    lightest1?: string;
    lightest2?: string;
  }

  interface SimplePaletteColorOptions {
    darker?: string;
    lighter?: string;
    lightest1?: string;
    lightest2?: string;
  }

  interface TypeBackground {
    cardGradient?: string;
    inputGradient?: string;
    inputGradientIcon?: string;
    treeGradient?: string;
  }
}
