export interface Theme {
  id: string;
  name: string;
  description: string;
  region: string;
  period: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    muted: string;
    mutedForeground: string;
    accent: string;
    accentForeground: string;
    border: string;
    input: string;
    ring: string;
  };
  cssVars: {
    '--background': string;
    '--foreground': string;
    '--card': string;
    '--card-foreground': string;
    '--primary': string;
    '--primary-foreground': string;
    '--secondary': string;
    '--secondary-foreground': string;
    '--muted': string;
    '--muted-foreground': string;
    '--accent': string;
    '--accent-foreground': string;
    '--border': string;
    '--input': string;
    '--ring': string;
  };
}

export const themes: Theme[] = [
  {
    id: 'english-countryside',
    name: 'English Countryside',
    description: 'Warm parchment and oak - perfect for long writing sessions',
    region: 'England',
    period: 'Victorian Era',
    colors: {
      background: '#faf8f5',
      foreground: '#2c2420',
      card: '#f0ebe3',
      cardForeground: '#2c2420',
      primary: '#d4a574',
      primaryForeground: '#ffffff',
      secondary: '#e8e0d5',
      secondaryForeground: '#2c2420',
      muted: '#e8e0d5',
      mutedForeground: '#6b5d4f',
      accent: '#c9b896',
      accentForeground: '#2c2420',
      border: '#d4a574',
      input: '#e8e0d5',
      ring: '#d4a574'
    },
    cssVars: {
      '--background': '35 25% 97%',
      '--foreground': '25 35% 15%',
      '--card': '35 20% 94%',
      '--card-foreground': '25 35% 15%',
      '--primary': '35 45% 55%',
      '--primary-foreground': '35 25% 97%',
      '--secondary': '30 15% 88%',
      '--secondary-foreground': '25 35% 15%',
      '--muted': '30 15% 88%',
      '--muted-foreground': '25 20% 45%',
      '--accent': '35 40% 65%',
      '--accent-foreground': '25 35% 15%',
      '--border': '30 15% 85%',
      '--input': '30 15% 85%',
      '--ring': '35 45% 55%'
    }
  },
  {
    id: 'parisian-cafe',
    name: 'Parisian Café',
    description: 'Elegant noir with champagne accents and bistro charm',
    region: 'France',
    period: 'Belle Époque',
    colors: {
      background: '#f5f5f0',
      foreground: '#1a1a1a',
      card: '#ebebeb',
      cardForeground: '#1a1a1a',
      primary: '#c9a961',
      primaryForeground: '#1a1a1a',
      secondary: '#e0e0db',
      secondaryForeground: '#1a1a1a',
      muted: '#d4d4cf',
      mutedForeground: '#5a5a5a',
      accent: '#b8986a',
      accentForeground: '#1a1a1a',
      border: '#c9c9c4',
      input: '#e0e0db',
      ring: '#c9a961'
    },
    cssVars: {
      '--background': '60 14% 96%',
      '--foreground': '0 0% 10%',
      '--card': '0 0% 92%',
      '--card-foreground': '0 0% 10%',
      '--primary': '42 45% 58%',
      '--primary-foreground': '0 0% 10%',
      '--secondary': '60 10% 88%',
      '--secondary-foreground': '0 0% 10%',
      '--muted': '60 8% 83%',
      '--muted-foreground': '0 0% 35%',
      '--accent': '38 35% 57%',
      '--accent-foreground': '0 0% 10%',
      '--border': '60 5% 79%',
      '--input': '60 10% 88%',
      '--ring': '42 45% 58%'
    }
  },
  {
    id: 'viennese-opera',
    name: 'Viennese Opera House',
    description: 'Rich burgundy and gold - opulent yet refined',
    region: 'Austria',
    period: 'Classical',
    colors: {
      background: '#faf7f5',
      foreground: '#2d1810',
      card: '#f5ede8',
      cardForeground: '#2d1810',
      primary: '#b8856a',
      primaryForeground: '#ffffff',
      secondary: '#e8ddd5',
      secondaryForeground: '#2d1810',
      muted: '#e8ddd5',
      mutedForeground: '#6d4c3d',
      accent: '#d4a88c',
      accentForeground: '#2d1810',
      border: '#d4c4b8',
      input: '#e8ddd5',
      ring: '#b8856a'
    },
    cssVars: {
      '--background': '25 43% 97%',
      '--foreground': '22 43% 13%',
      '--card': '25 30% 93%',
      '--card-foreground': '22 43% 13%',
      '--primary': '22 35% 57%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '28 25% 88%',
      '--secondary-foreground': '22 43% 13%',
      '--muted': '28 25% 88%',
      '--muted-foreground': '22 28% 34%',
      '--accent': '28 50% 69%',
      '--accent-foreground': '22 43% 13%',
      '--border': '30 18% 83%',
      '--input': '28 25% 88%',
      '--ring': '22 35% 57%'
    }
  },
  {
    id: 'berlin-modern',
    name: 'Berlin Modern',
    description: 'Clean minimalist design with precision and clarity',
    region: 'Germany',
    period: 'Bauhaus Modern',
    colors: {
      background: '#fafafa',
      foreground: '#1f1f1f',
      card: '#f2f2f2',
      cardForeground: '#1f1f1f',
      primary: '#7a7a7a',
      primaryForeground: '#ffffff',
      secondary: '#e5e5e5',
      secondaryForeground: '#1f1f1f',
      muted: '#e5e5e5',
      mutedForeground: '#6b6b6b',
      accent: '#9a9a9a',
      accentForeground: '#1f1f1f',
      border: '#d4d4d4',
      input: '#e5e5e5',
      ring: '#7a7a7a'
    },
    cssVars: {
      '--background': '0 0% 98%',
      '--foreground': '0 0% 12%',
      '--card': '0 0% 95%',
      '--card-foreground': '0 0% 12%',
      '--primary': '0 0% 48%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '0 0% 90%',
      '--secondary-foreground': '0 0% 12%',
      '--muted': '0 0% 90%',
      '--muted-foreground': '0 0% 42%',
      '--accent': '0 0% 60%',
      '--accent-foreground': '0 0% 12%',
      '--border': '0 0% 83%',
      '--input': '0 0% 90%',
      '--ring': '0 0% 48%'
    }
  },
  {
    id: 'jazz-club',
    name: 'American Jazz Club',
    description: 'Deep blues with brass accents - smooth and sophisticated',
    region: 'United States',
    period: 'Jazz Age',
    colors: {
      background: '#f8f6f4',
      foreground: '#1a1614',
      card: '#ebe8e4',
      cardForeground: '#1a1614',
      primary: '#9d7e5f',
      primaryForeground: '#ffffff',
      secondary: '#ddd9d4',
      secondaryForeground: '#1a1614',
      muted: '#ddd9d4',
      mutedForeground: '#5a524a',
      accent: '#b89968',
      accentForeground: '#1a1614',
      border: '#c9c0b5',
      input: '#ddd9d4',
      ring: '#9d7e5f'
    },
    cssVars: {
      '--background': '30 25% 96%',
      '--foreground': '25 12% 10%',
      '--card': '30 15% 92%',
      '--card-foreground': '25 12% 10%',
      '--primary': '32 25% 50%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '30 12% 87%',
      '--secondary-foreground': '25 12% 10%',
      '--muted': '30 12% 87%',
      '--muted-foreground': '28 10% 33%',
      '--accent': '38 35% 56%',
      '--accent-foreground': '25 12% 10%',
      '--border': '32 18% 76%',
      '--input': '30 12% 87%',
      '--ring': '32 25% 50%'
    }
  },
  {
    id: 'venetian-renaissance',
    name: 'Venetian Renaissance',
    description: 'Terracotta and gold leaf with marble elegance',
    region: 'Italy',
    period: 'Renaissance',
    colors: {
      background: '#faf8f6',
      foreground: '#2b1e15',
      card: '#f2ece6',
      cardForeground: '#2b1e15',
      primary: '#c98a5a',
      primaryForeground: '#ffffff',
      secondary: '#e6dfd7',
      secondaryForeground: '#2b1e15',
      muted: '#e6dfd7',
      mutedForeground: '#6d5848',
      accent: '#d4a173',
      accentForeground: '#2b1e15',
      border: '#d4c7ba',
      input: '#e6dfd7',
      ring: '#c98a5a'
    },
    cssVars: {
      '--background': '35 40% 97%',
      '--foreground': '28 35% 13%',
      '--card': '35 25% 93%',
      '--card-foreground': '28 35% 13%',
      '--primary': '25 50% 57%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '35 20% 88%',
      '--secondary-foreground': '28 35% 13%',
      '--muted': '35 20% 88%',
      '--muted-foreground': '28 20% 36%',
      '--accent': '28 55% 64%',
      '--accent-foreground': '28 35% 13%',
      '--border': '32 22% 81%',
      '--input': '35 20% 88%',
      '--ring': '25 50% 57%'
    }
  },
  {
    id: 'baroque-palace',
    name: 'Baroque Palace',
    description: 'Ornate gold and royal tones with luxurious comfort',
    region: 'Versailles',
    period: 'Baroque',
    colors: {
      background: '#faf9f7',
      foreground: '#251c14',
      card: '#f3efe9',
      cardForeground: '#251c14',
      primary: '#c9a55f',
      primaryForeground: '#ffffff',
      secondary: '#e8e2d8',
      secondaryForeground: '#251c14',
      muted: '#e8e2d8',
      mutedForeground: '#6b5a45',
      accent: '#d4b574',
      accentForeground: '#251c14',
      border: '#d4caba',
      input: '#e8e2d8',
      ring: '#c9a55f'
    },
    cssVars: {
      '--background': '40 30% 98%',
      '--foreground': '32 32% 12%',
      '--card': '38 22% 94%',
      '--card-foreground': '32 32% 12%',
      '--primary': '42 48% 58%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '42 25% 89%',
      '--secondary-foreground': '32 32% 12%',
      '--muted': '42 25% 89%',
      '--muted-foreground': '35 22% 35%',
      '--accent': '42 50% 65%',
      '--accent-foreground': '32 32% 12%',
      '--border': '38 20% 82%',
      '--input': '42 25% 89%',
      '--ring': '42 48% 58%'
    }
  },
  {
    id: 'classical-library',
    name: 'Classical Library',
    description: 'Deep greens and leather browns for focused study',
    region: 'Oxford',
    period: 'Georgian',
    colors: {
      background: '#f7f8f5',
      foreground: '#1c1f18',
      card: '#eef0ea',
      cardForeground: '#1c1f18',
      primary: '#7a8e6a',
      primaryForeground: '#ffffff',
      secondary: '#e2e6dc',
      secondaryForeground: '#1c1f18',
      muted: '#e2e6dc',
      mutedForeground: '#525a48',
      accent: '#8fa17e',
      accentForeground: '#1c1f18',
      border: '#c9d1bf',
      input: '#e2e6dc',
      ring: '#7a8e6a'
    },
    cssVars: {
      '--background': '95 20% 97%',
      '--foreground': '95 10% 11%',
      '--card': '95 15% 93%',
      '--card-foreground': '95 10% 11%',
      '--primary': '100 18% 49%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '95 18% 88%',
      '--secondary-foreground': '95 10% 11%',
      '--muted': '95 18% 88%',
      '--muted-foreground': '95 12% 33%',
      '--accent': '100 18% 56%',
      '--accent-foreground': '95 10% 11%',
      '--border': '95 15% 79%',
      '--input': '95 18% 88%',
      '--ring': '100 18% 49%'
    }
  },
  {
    id: 'nordic-minimal',
    name: 'Nordic Minimalism',
    description: 'Soft grays and birch tones with serene simplicity',
    region: 'Scandinavia',
    period: 'Contemporary',
    colors: {
      background: '#f9f9f8',
      foreground: '#2a2826',
      card: '#f2f1ef',
      cardForeground: '#2a2826',
      primary: '#9b9490',
      primaryForeground: '#ffffff',
      secondary: '#e6e4e1',
      secondaryForeground: '#2a2826',
      muted: '#e6e4e1',
      mutedForeground: '#6b6764',
      accent: '#aba7a3',
      accentForeground: '#2a2826',
      border: '#d4d1cc',
      input: '#e6e4e1',
      ring: '#9b9490'
    },
    cssVars: {
      '--background': '40 10% 97%',
      '--foreground': '30 6% 16%',
      '--card': '40 8% 94%',
      '--card-foreground': '30 6% 16%',
      '--primary': '30 6% 59%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '40 8% 89%',
      '--secondary-foreground': '30 6% 16%',
      '--muted': '40 8% 89%',
      '--muted-foreground': '30 4% 41%',
      '--accent': '30 6% 65%',
      '--accent-foreground': '30 6% 16%',
      '--border': '40 6% 81%',
      '--input': '40 8% 89%',
      '--ring': '30 6% 59%'
    }
  },
  {
    id: 'art-deco',
    name: 'Art Deco Manhattan',
    description: 'Geometric elegance with champagne and obsidian',
    region: 'New York',
    period: 'Art Deco',
    colors: {
      background: '#f8f7f5',
      foreground: '#1a1816',
      card: '#edeae6',
      cardForeground: '#1a1816',
      primary: '#b89f77',
      primaryForeground: '#1a1816',
      secondary: '#dfdcd7',
      secondaryForeground: '#1a1816',
      muted: '#dfdcd7',
      mutedForeground: '#5a5550',
      accent: '#c9b28a',
      accentForeground: '#1a1816',
      border: '#cac4ba',
      input: '#dfdcd7',
      ring: '#b89f77'
    },
    cssVars: {
      '--background': '35 18% 96%',
      '--foreground': '30 8% 10%',
      '--card': '35 12% 92%',
      '--card-foreground': '30 8% 10%',
      '--primary': '40 30% 60%',
      '--primary-foreground': '30 8% 10%',
      '--secondary': '35 12% 87%',
      '--secondary-foreground': '30 8% 10%',
      '--muted': '35 12% 87%',
      '--muted-foreground': '30 6% 34%',
      '--accent': '40 35% 67%',
      '--accent-foreground': '30 8% 10%',
      '--border': '35 12% 77%',
      '--input': '35 12% 87%',
      '--ring': '40 30% 60%'
    }
  },
  {
    id: 'cyberpunk-studio',
    name: 'Cyberpunk Studio',
    description: 'Futuristic dark mode with neon efficiency',
    region: 'Neo-Tokyo',
    period: 'Futuristic',
    colors: {
      background: '#0f0f14',
      foreground: '#e8e6f0',
      card: '#18181f',
      cardForeground: '#e8e6f0',
      primary: '#9d7eff',
      primaryForeground: '#ffffff',
      secondary: '#242430',
      secondaryForeground: '#e8e6f0',
      muted: '#2a2a38',
      mutedForeground: '#a8a6b4',
      accent: '#b899ff',
      accentForeground: '#18181f',
      border: '#3a3a48',
      input: '#242430',
      ring: '#9d7eff'
    },
    cssVars: {
      '--background': '240 20% 7%',
      '--foreground': '250 30% 92%',
      '--card': '240 15% 10%',
      '--card-foreground': '250 30% 92%',
      '--primary': '260 100% 74%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '240 15% 17%',
      '--secondary-foreground': '250 30% 92%',
      '--muted': '240 17% 20%',
      '--muted-foreground': '250 12% 68%',
      '--accent': '260 100% 80%',
      '--accent-foreground': '240 15% 10%',
      '--border': '240 12% 26%',
      '--input': '240 15% 17%',
      '--ring': '260 100% 74%'
    }
  },
  {
    id: 'zen-garden',
    name: 'Zen Garden',
    description: 'Natural bamboo and stone for peaceful creation',
    region: 'Japan',
    period: 'Traditional',
    colors: {
      background: '#f8f9f6',
      foreground: '#1f241c',
      card: '#f0f2ec',
      cardForeground: '#1f241c',
      primary: '#7a9070',
      primaryForeground: '#ffffff',
      secondary: '#e4e8df',
      secondaryForeground: '#1f241c',
      muted: '#e4e8df',
      mutedForeground: '#545c4e',
      accent: '#8fa584',
      accentForeground: '#1f241c',
      border: '#cbd3c2',
      input: '#e4e8df',
      ring: '#7a9070'
    },
    cssVars: {
      '--background': '100 18% 97%',
      '--foreground': '105 12% 12%',
      '--card': '100 15% 94%',
      '--card-foreground': '105 12% 12%',
      '--primary': '105 18% 51%',
      '--primary-foreground': '0 0% 100%',
      '--secondary': '100 18% 89%',
      '--secondary-foreground': '105 12% 12%',
      '--muted': '100 18% 89%',
      '--muted-foreground': '100 10% 34%',
      '--accent': '105 18% 59%',
      '--accent-foreground': '105 12% 12%',
      '--border': '100 15% 80%',
      '--input': '100 18% 89%',
      '--ring': '105 18% 51%'
    }
  }
];

export function getTheme(id: string): Theme | undefined {
  return themes.find(theme => theme.id === id);
}

export function getDefaultTheme(): Theme {
  return themes[0]; // English Countryside
}
