// Photos from Pixabay (pixabay.com), used under the Pixabay Content License:
// free for commercial use, no attribution required. We credit the photographers on /credits anyway.
// The people shown are not Terein Kugeroniot farmers or customers; don't caption them as such.

export type Photo = { src: string; width: number; height: number; alt: string; author: string; source: string };

export const PHOTOS = {
  "hero-hands-cherries": { src: "/images/hero-hands-cherries.jpg", width: 1280, height: 853, alt: "Hands holding freshly picked ripe red coffee cherries", author: "u_yug5c44wtg", source: "https://pixabay.com/photos/coffee-caffeine-coffee-berries-7839536/" },
  "nursery-seedlings": { src: "/images/nursery-seedlings.jpg", width: 1280, height: 719, alt: "Rows of young coffee seedlings in nursery bags", author: "ngtghaivanamg", source: "https://pixabay.com/photos/coffee-seed-coffee-seed-fresh-2886929/" },
  "seedling-leaves": { src: "/images/seedling-leaves.jpg", width: 1280, height: 853, alt: "Young coffee seedlings with their first leaves", author: "danramirez", source: "https://pixabay.com/photos/plant-coffee-earth-planting-sheets-3923923/" },
  "seedling-germinating": { src: "/images/seedling-germinating.jpg", width: 1280, height: 960, alt: "Coffee seeds germinating in nursery soil", author: "MaliAroestiPhotography", source: "https://pixabay.com/photos/coffee-beans-grow-sprouts-5043664/" },
  "cherries-unripe": { src: "/images/cherries-unripe.jpg", width: 1280, height: 853, alt: "Green, unripe coffee cherries on the branch", author: "lotusdigitals6", source: "https://pixabay.com/photos/coffee-plant-seeds-buds-grains-6350849/" },
  "cherries-ripening": { src: "/images/cherries-ripening.jpg", width: 1280, height: 853, alt: "Coffee cherries ripening from green to yellow", author: "FranciscoJavierCoradoR", source: "https://pixabay.com/photos/plant-bush-branch-grain-maturation-7599090/" },
  "cherries-ripe": { src: "/images/cherries-ripe.jpg", width: 720, height: 1280, alt: "A branch heavy with ripe red coffee cherries", author: "vandelinodias", source: "https://pixabay.com/photos/coffee-farm-ro%C3%A7a-minas-plant-1009800/" },
  "picking-hands": { src: "/images/picking-hands.jpg", width: 1280, height: 853, alt: "Hands picking ripe coffee cherries", author: "danramirez", source: "https://pixabay.com/photos/coffee-drink-caffeine-cafe-fresh-3923897/" },
  "drying-parchment": { src: "/images/drying-parchment.jpg", width: 1280, height: 960, alt: "Parchment coffee being raked on drying beds", author: "shulawaining", source: "https://pixabay.com/photos/coffee-coffee-beans-beans-2508128/" },
  "drying-naturals": { src: "/images/drying-naturals.jpg", width: 1280, height: 853, alt: "Coffee cherries drying in the sun", author: "Young_n", source: "https://pixabay.com/photos/coffee-tree-yellow-bean-growing-1548771/" },
  "beans-green": { src: "/images/beans-green.jpg", width: 1280, height: 960, alt: "Green (unroasted) coffee beans", author: "Schmucki", source: "https://pixabay.com/photos/raw-coffee-coffee-beans-coffee-927604/" },
  "beans-roasted": { src: "/images/beans-roasted.jpg", width: 1280, height: 853, alt: "Roasted coffee beans", author: "Shutterbug26", source: "https://pixabay.com/photos/coffee-beans-seed-caffeine-cafe-1239226/" },
  "roaster": { src: "/images/roaster.jpg", width: 1280, height: 853, alt: "Coffee beans turning in a roaster", author: "motomotosc", source: "https://pixabay.com/photos/coffee-beans-caffeine-roasted-8406187/" },
  "farmer-field": { src: "/images/farmer-field.jpg", width: 1280, height: 854, alt: "A coffee farmer standing among his coffee trees", author: "gunnarmallon", source: "https://pixabay.com/photos/farmer-jungle-tanzania-africa-4493421/" },
  "farmer-picking": { src: "/images/farmer-picking.jpg", width: 1280, height: 853, alt: "A farmer picking coffee cherries", author: "MARXCINE", source: "https://pixabay.com/photos/woman-worker-farmer-coffee-harvest-8147979/" },
  "farm-shade-trees": { src: "/images/farm-shade-trees.jpg", width: 1280, height: 960, alt: "Coffee bushes growing under shade trees", author: "sarangib", source: "https://pixabay.com/photos/coffee-plantation-coffea-robusta-345371/" },
  "warehouse-sacks": { src: "/images/warehouse-sacks.jpg", width: 1280, height: 853, alt: "Sacks of coffee being loaded onto a truck at a warehouse", author: "HunterProducciones", source: "https://pixabay.com/photos/farming-colombian-coffee-colombia-6959638/" },
  "sack-green-beans": { src: "/images/sack-green-beans.jpg", width: 1280, height: 849, alt: "A jute sack of green coffee beans", author: "April-Rodmyre", source: "https://pixabay.com/photos/coffee-beans-espresso-raw-uncooked-625693/" },
  "sack-roasted-beans": { src: "/images/sack-roasted-beans.jpg", width: 1280, height: 837, alt: "A burlap sack spilling roasted coffee beans", author: "Ylanite", source: "https://pixabay.com/photos/coffee-beans-coffee-beans-aroma-3076958/" },
  "retail-bag": { src: "/images/retail-bag.jpg", width: 1280, height: 960, alt: "A paper bag of roasted coffee beans", author: "Engin_Akyurt", source: "https://pixabay.com/photos/coffee-caffeine-seeds-raw-morning-7614369/" },
  "coffee-drinker": { src: "/images/coffee-drinker.jpg", width: 1280, height: 853, alt: "A woman enjoying a cup of coffee at home", author: "16692474", source: "https://pixabay.com/photos/portrait-woman-human-person-home-5367362/" },
  "latte": { src: "/images/latte.jpg", width: 1280, height: 737, alt: "A cup of coffee with latte art", author: "Pexels", source: "https://pixabay.com/photos/caffeine-coffee-cup-coffee-cup-1866758/" },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof PHOTOS;

export const isPhoto = (k: string | null | undefined): k is PhotoKey => !!k && k in PHOTOS;
