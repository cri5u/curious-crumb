// Independently curated generic food names. IDs are permanent; never rename/reuse an ID.
export const groups=[
['Fruit','🍎','Apple|Apricot|Avocado|Banana|Blackberry|Blueberry|Cherry|Clementine|Cranberry|Date|Dragon fruit|Fig|Grape|Grapefruit|Guava|Kiwi|Lemon|Lime|Lychee|Mandarin|Mango|Melon|Nectarine|Orange|Papaya|Passion fruit|Peach|Pear|Persimmon|Pineapple|Plum|Pomegranate|Prune|Raspberry|Redcurrant|Strawberry|Watermelon'],
['Vegetables','🥕','Artichoke|Asparagus|Aubergine|Beetroot|Bell pepper|Bok choy|Broccoli|Brussels sprouts|Butternut squash|Cabbage|Carrot|Cauliflower|Celery|Chard|Courgette|Cucumber|Fennel|Green bean|Kale|Kohlrabi|Leek|Lettuce|Mushroom|Okra|Onion|Parsnip|Potato|Pumpkin|Radish|Red cabbage|Rocket|Rutabaga|Spinach|Sweet potato|Tomato|Turnip'],
['Grains & starches','🌾','Amaranth|Barley|Bread|Buckwheat|Bulgur|Corn|Couscous|Millet|Oats|Pasta|Polenta|Quinoa|Rice|Rye|Semolina|Spelt|Wheat'],
['Legumes','🫘','Black bean|Butter bean|Cannellini bean|Chickpea|Edamame|Green lentil|Green pea|Kidney bean|Lupin|Mung bean|Red lentil|Soybean|Split pea|Tofu|White bean'],
['Meat & poultry','🍗','Beef|Chicken|Duck|Goat|Lamb|Pork|Rabbit|Turkey'],
['Fish & seafood','🐟','Anchovy|Cod|Crab|Haddock|Herring|Mackerel|Mussel|Plaice|Salmon|Sardine|Sea bass|Shrimp|Sole|Trout|Tuna'],
['Eggs & dairy','🥚','Butter|Cheddar|Cottage cheese|Cow milk|Egg|Feta|Goat cheese|Gouda|Greek yoghurt|Kefir|Mozzarella|Plain yoghurt|Quark|Ricotta'],
['Nuts & seeds','🌰','Almond|Brazil nut|Cashew|Chia seed|Flaxseed|Hazelnut|Macadamia|Peanut|Pecan|Pine nut|Pistachio|Pumpkin seed|Sesame|Sunflower seed|Walnut'],
['Herbs, spices & oils','🌿','Basil|Cardamom|Chives|Cinnamon|Coriander|Cumin|Dill|Garlic|Ginger|Mint|Nutmeg|Olive oil|Oregano|Paprika|Parsley|Rosemary|Sage|Tarragon|Thyme|Turmeric|Vanilla'],
['Other','🍽️','Coconut|Tahini|Tempeh']
];
const emoji={Apple:'🍎',Avocado:'🥑',Banana:'🍌',Mango:'🥭',Pear:'🍐',Peach:'🍑',Grape:'🍇',Strawberry:'🍓',Blueberry:'🫐',Watermelon:'🍉',Orange:'🍊',Kiwi:'🥝',Pineapple:'🍍',Cherry:'🍒',Broccoli:'🥦',Carrot:'🥕',Potato:'🥔',Tomato:'🍅',Cucumber:'🥒',Corn:'🌽',Egg:'🥚',Peanut:'🥜',Bread:'🍞',Rice:'🍚',Salmon:'🐟','Sweet potato':'🍠',Coconut:'🥥'};
export const catalogue=groups.flatMap(([category,icon,names])=>names.split('|').map(name=>({id:'food:'+name.toLowerCase().replace(/ +/g,'-'),name,category,icon:emoji[name]||icon})));
