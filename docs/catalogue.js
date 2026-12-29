// Independently curated generic food names. IDs are permanent; never rename/reuse an ID.
export const groups=[
['Fruit','🍎','Apple|Apricot|Avocado|Banana|Blackberry|Blueberry|Cherry|Clementine|Cranberry|Date|Dragon fruit|Fig|Grape|Grapefruit|Guava|Kiwi|Lemon|Lime|Lychee|Mandarin|Mango|Melon|Nectarine|Orange|Papaya|Passion fruit|Peach|Pear|Persimmon|Pineapple|Plum|Pomegranate|Prune|Raspberry|Redcurrant|Strawberry|Watermelon|Blackcurrant|Gooseberry|Dried apricot|Dried fig|Dried mango|Raisins'],
['Vegetables','🥕','Artichoke|Asparagus|Aubergine|Beetroot|Bell pepper|Bok choy|Broccoli|Brussels sprouts|Butternut squash|Cabbage|Carrot|Cauliflower|Celery|Chard|Courgette|Cucumber|Fennel|Green bean|Kale|Kohlrabi|Leek|Lettuce|Mushroom|Okra|Onion|Parsnip|Potato|Pumpkin|Radish|Red cabbage|Rocket|Rutabaga|Spinach|Sweet potato|Tomato|Turnip|Celeriac|Endive|Chicory|Snow pea|Sugar snap pea|Romanesco|Spring onion|Shallot|Bean sprouts|Oyster mushroom|Shiitake|Pointed cabbage|Watercress|Rhubarb|Radicchio'],
['Grains & starches','🌾','Amaranth|Barley|Bread|Buckwheat|Bulgur|Corn|Couscous|Millet|Oats|Pasta|Polenta|Quinoa|Rice|Rye|Semolina|Spelt|Wheat|Wholemeal bread|Rye bread|Oat bran|Wheat bran|Rice noodles|Soba noodles|Egg noodles|Rice cake|Tortilla|Pearl couscous'],
['Legumes','🫘','Black bean|Butter bean|Cannellini bean|Chickpea|Edamame|Green lentil|Green pea|Kidney bean|Lupin|Mung bean|Red lentil|Soybean|Split pea|Tofu|White bean|Brown lentil|Black lentil|Black-eyed pea|Broad bean|Borlotti bean|Pinto bean|Hummus'],
['Meat & poultry','🍗','Beef|Chicken|Duck|Goat|Lamb|Pork|Rabbit|Turkey|Veal'],
['Fish & seafood','🐟','Anchovy|Cod|Crab|Haddock|Herring|Mackerel|Mussel|Plaice|Salmon|Sardine|Sea bass|Shrimp|Sole|Trout|Tuna|Pollock|Hake|Tilapia|Pangasius|Sea bream|Squid|Scallop'],
['Eggs & dairy','🥚','Butter|Cheddar|Cottage cheese|Cow milk|Egg|Feta|Goat cheese|Gouda|Greek yoghurt|Kefir|Mozzarella|Plain yoghurt|Quark|Ricotta|Goat milk|Cream cheese|Mascarpone|Parmesan|Emmental|Buttermilk|Quail egg'],
['Nuts & seeds','🌰','Almond|Brazil nut|Cashew|Chia seed|Flaxseed|Hazelnut|Macadamia|Peanut|Pecan|Pine nut|Pistachio|Pumpkin seed|Sesame|Sunflower seed|Walnut|Hemp seed|Poppy seed|Peanut butter|Almond butter|Cashew butter|Hazelnut butter'],
['Herbs, spices & oils','🌿','Basil|Cardamom|Chives|Cinnamon|Coriander|Cumin|Dill|Garlic|Ginger|Mint|Nutmeg|Olive oil|Oregano|Paprika|Parsley|Rosemary|Sage|Tarragon|Thyme|Turmeric|Vanilla|Mustard seed|Mustard|Bay leaf|Black pepper|Coriander seed|Fennel seed|Rapeseed oil|Sunflower oil|Sesame oil|Coconut oil'],
['Other','🍽️','Coconut|Tahini|Tempeh|Passata|Tomato paste|Coconut milk|Olives|Miso|Soy sauce']
];
// Prefer exact symbols, then visually close or neutral food-family symbols.
// A decorative icon never determines allergen labels.
const byName=new Map();
const assign=(icon,names)=>{for(const name of names.split('|'))byName.set(name,icon)};
assign('🍎','Apple');assign('🍑','Apricot|Nectarine|Peach');assign('🥑','Avocado');assign('🍌','Banana');
assign('🫐','Blackberry|Blueberry');assign('🍒','Cherry');assign('🍊','Clementine|Grapefruit|Mandarin|Orange');
assign('🍇','Grape');assign('🥝','Kiwi');assign('🍋','Lemon');assign('🍋‍🟩','Lime');assign('🥭','Mango');
assign('🍈','Melon');assign('🍐','Pear');assign('🍍','Pineapple');assign('🍓','Strawberry');assign('🍉','Watermelon');
assign('🧺','Cranberry|Date|Dragon fruit|Fig|Guava|Lychee|Papaya|Passion fruit|Persimmon|Plum|Pomegranate|Prune|Raspberry|Redcurrant');
assign('🌱','Artichoke|Asparagus|Beetroot|Fennel|Kohlrabi|Okra|Parsnip|Radish|Rutabaga|Turnip');
assign('🍆','Aubergine');assign('🫑','Bell pepper');assign('🥬','Bok choy|Brussels sprouts|Cabbage|Celery|Chard|Kale|Leek|Lettuce|Red cabbage|Rocket|Spinach');
assign('🥦','Broccoli');assign('🌱','Cauliflower');assign('🎃','Butternut squash|Pumpkin');assign('🥕','Carrot');assign('🥒','Courgette|Cucumber');
assign('🫛','Green bean|Green pea|Edamame');assign('🍄‍🟫','Mushroom');assign('🧅','Onion');assign('🥔','Potato');assign('🍠','Sweet potato');assign('🍅','Tomato');
assign('🌾','Amaranth|Barley|Buckwheat|Bulgur|Millet|Quinoa|Rye|Spelt|Wheat');assign('🍞','Bread');assign('🌽','Corn');
assign('🥣','Couscous|Oats|Polenta|Semolina');assign('🍝','Pasta');assign('🍚','Rice');
assign('🫘','Black bean|Butter bean|Cannellini bean|Chickpea|Green lentil|Kidney bean|Lupin|Mung bean|Red lentil|Soybean|Split pea|White bean');
assign('🍽️','Tofu|Tempeh');assign('🥩','Beef|Goat|Lamb|Pork|Rabbit');assign('🍗','Chicken|Duck|Turkey');
assign('🐟','Anchovy|Cod|Haddock|Herring|Mackerel|Plaice|Salmon|Sardine|Sea bass|Sole|Trout|Tuna');
assign('🦀','Crab');assign('🦐','Shrimp');assign('🐚','Mussel');
assign('🧈','Butter');assign('🧀','Cheddar|Cottage cheese|Feta|Goat cheese|Gouda|Mozzarella|Quark|Ricotta');
assign('🥛','Cow milk|Kefir');assign('🥚','Egg');assign('🥣','Greek yoghurt|Plain yoghurt');
assign('🌰','Almond|Brazil nut|Cashew|Hazelnut|Macadamia|Pecan|Pine nut|Pistachio|Walnut');assign('🥜','Peanut');
assign('🌱','Chia seed|Flaxseed|Pumpkin seed|Sesame|Sunflower seed');
assign('🌿','Basil|Chives|Coriander|Dill|Mint|Oregano|Parsley|Rosemary|Sage|Tarragon|Thyme');
assign('🫙','Cardamom|Cinnamon|Cumin|Nutmeg|Paprika|Turmeric|Vanilla|Tahini');assign('🧄','Garlic');assign('🫚','Ginger');assign('🫒','Olive oil');
assign('🥥','Coconut');
// v0.1.4 additions — explicit icons, independent of allergen labels.
assign('🧺','Blackcurrant|Gooseberry|Dried fig');
assign('🍑','Dried apricot');
assign('🥭','Dried mango');
assign('🍇','Raisins');
assign('🌱','Celeriac|Romanesco|Bean sprouts|Rhubarb|Hemp seed|Poppy seed|Mustard seed|Coriander seed|Fennel seed');
assign('🥬','Endive|Chicory|Pointed cabbage|Radicchio');
assign('🫛','Snow pea|Sugar snap pea|Broad bean');
assign('🧅','Spring onion|Shallot');
assign('🍄‍🟫','Oyster mushroom|Shiitake');
assign('🌿','Watercress|Bay leaf');
assign('🍞','Wholemeal bread|Rye bread');
assign('🌾','Oat bran|Wheat bran');
assign('🍜','Rice noodles|Soba noodles|Egg noodles');
assign('🍘','Rice cake');
assign('🫓','Tortilla');
assign('🥣','Pearl couscous');
assign('🫘','Brown lentil|Black lentil|Black-eyed pea|Borlotti bean|Pinto bean|Hummus');
assign('🥩','Veal');
assign('🐟','Pollock|Hake|Tilapia|Pangasius|Sea bream');
assign('🦑','Squid');
assign('🐚','Scallop');
assign('🥛','Goat milk|Buttermilk');
assign('🧀','Cream cheese|Mascarpone|Parmesan|Emmental');
assign('🥚','Quail egg');
assign('🥜','Peanut butter');
assign('🌰','Almond butter|Cashew butter|Hazelnut butter');
assign('🫙','Mustard|Black pepper|Rapeseed oil|Sunflower oil|Sesame oil|Coconut oil|Miso|Soy sauce');
assign('🍅','Passata|Tomato paste');
assign('🥥','Coconut milk');
assign('🫒','Olives');
export const catalogue=groups.flatMap(([category,icon,names])=>names.split('|').map(name=>({id:'food:'+name.toLowerCase().replace(/ +/g,'-'),name,category,icon:byName.get(name)??icon})));
const normalize=name=>String(name??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const suggestions=new Map(catalogue.map(f=>[normalize(f.name),f.icon]));
for(const [name,icon] of Object.entries({'zucchini':'🥒','eggplant':'🍆','capsicum':'🫑','bell peppers':'🫑','yogurt':'🥣','yoghurt':'🥣','milk':'🥛','mamăligă':'🥣','mamaliga':'🥣','polenta':'🥣','pancake':'🥞','pancakes':'🥞','clătită':'🥞','clatite':'🥞','pasta sauce':'🫙','soup':'🥣','hummus':'🫘','porridge':'🥣','oatmeal':'🥣','peanut butter':'🥜','almond butter':'🌰','apple sauce':'🍎','applesauce':'🍎','appel':'🍎','banaan':'🍌','aardappel':'🥔','wortel':'🥕','komkommer':'🥒','kaas':'🧀','ei':'🥚','melk':'🥛','aardbei':'🍓','măr':'🍎','cartof':'🥔','morcov':'🥕','ou':'🥚','lapte':'🥛','brânză':'🧀'}))suggestions.set(normalize(name),icon);
const fallback={'Fruit':'🧺','Vegetables':'🌱','Grains & starches':'🌾','Legumes':'🫘','Meat & poultry':'🥩','Fish & seafood':'🐟','Eggs & dairy':'🥛','Nuts & seeds':'🌱','Herbs, spices & oils':'🌿','Other':'🍽️'};
export const EMOJI_OPTIONS=Object.freeze({
 '🍎':'Apple','🍏':'Green apple','🍐':'Pear','🍊':'Citrus','🍋':'Lemon','🍋‍🟩':'Lime','🍌':'Banana','🍉':'Watermelon','🍇':'Grapes','🍓':'Strawberry','🫐':'Berries','🍒':'Cherries','🍑':'Stone fruit','🥭':'Mango','🍍':'Pineapple','🥝':'Kiwi','🍈':'Melon','🥑':'Avocado','🥥':'Coconut','🧺':'Produce basket',
 '🥕':'Carrot','🥔':'Potato','🍠':'Sweet potato','🍅':'Tomato','🥦':'Broccoli','🥬':'Leafy greens','🥒':'Cucumber','🍆':'Aubergine','🫑':'Bell pepper','🌶️':'Chilli','🎃':'Squash / pumpkin','🧅':'Onion','🧄':'Garlic','🫚':'Ginger','🍄‍🟫':'Mushroom','🌱':'Plant / seeds','🌿':'Herbs','🫒':'Olive','🌽':'Corn','🫛':'Peas / pods','🫘':'Beans','🌾':'Grains','🍞':'Bread','🍚':'Rice','🍝':'Pasta','🍜':'Noodles','🍘':'Rice cracker','🫓':'Flatbread','🦑':'Squid','🥣':'Bowl','🥞':'Pancakes','🥩':'Meat','🍗':'Poultry','🐟':'Fish','🦀':'Crab','🦐':'Shrimp','🐚':'Shellfish','🥚':'Egg','🥛':'Milk','🧈':'Butter','🧀':'Cheese','🌰':'Nuts','🥜':'Peanuts','🫙':'Jar / spices','🍽️':'Food / dish'
});
// One emoji cluster, including flags, keycaps and joined emoji.
const emojiPattern=/^(?:\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*|\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3)$/u;
export const validEmoji=value=>typeof value==='string'&&value.length<=64&&(Object.hasOwn(EMOJI_OPTIONS,value)||emojiPattern.test(value));
export function suggestIcon(name,category){return suggestions.get(normalize(name))??(Object.hasOwn(fallback,category)?fallback[category]:'🍽️')}
export function foodIcon(food,original){return food.emoji??original?.icon??suggestIcon(food.name,food.category)}
