// Thapar Dive question bank, from the "Thapar Krillion Game Questions — Master Host Sheet".
// The worker serves 7 prompts per day, rotating through this list.
// Host-sheet tiers map onto the game's tiers by rarity:
//   Tier 1 (10) → plankton · Tier 2 (20) → schooler · Tier 3 (30) → rare · Tier 4 (40) → deepcut · Tier 5 (50) → krillion
// Players type free text: only the answer, its aliases and small typos (1–2 letters) are accepted,
// so every answer lists the short forms people actually type.
import { MORE } from './more-answers.mjs';
const a = (answer, tier, aliases = []) => ({ answer, tier, aliases });
const [T1, T2, T3, T4, T5] = ['plankton', 'schooler', 'rare', 'deepcut', 'krillion'];
export const DEMO = {
  dayNumber: 1, source: 'Thapar Krillion host sheet',
  prompts: [
    { id: 'q1', text: 'Name something long and cylindrical you hold with both hands at Urja', answers: [
      a('Cricket bat', T1, ['bat']), a('Hockey stick', T1, ['hockey']), a('Relay baton', T1, ['baton']), a('Racket handle', T1, ['racket', 'racquet', 'badminton racket', 'tennis racket', 'badminton racquet', 'tennis racquet']),
      a('Barbell', T2, ['weightlifting rod', 'rod', 'barbell rod', 'weightlifting bar', 'bar']), a('Tug-of-war rope', T2, ['tug of war', 'rope']), a('Javelin', T2), a('Baseball bat', T2, ['softball bat', 'baseball', 'softball']),
      a('Trophy', T3, ['large trophy', 'championship cup', 'cup', 'trophy cup']), a('Foam roller', T3, ['roller']), a('Giant water bottle', T3, ['water bottle', 'bottle', 'shaker']), a('Cricket stumps', T3, ['stumps', 'stump', 'wickets']),
      a('Yoga mat', T4, ['exercise mat', 'mat', 'rolled up yoga mat', 'rolled up mat']), a('Team banner', T4, ['banner', 'poster', 'rolled up banner', 'rolled up poster']), a('Megaphone', T4, ['cheer horn', 'horn']), a('Tripod', T4, ['monopod', 'camera tripod', 'camera monopod']),
      a('Cold coffee cup', T5, ['cold coffee', 'slushie', 'slushie cup', 'coffee cup']), a('Rulebook', T5, ['rule book', 'fixture chart', 'rolled up rulebook']), a('Shuttlecock tube', T5, ['shuttle tube', 'shuttlecock box', 'shuttlecock']), a('Pool cue', T5, ['cue stick', 'cue', 'pool stick', 'pool cue stick']),
    ] },
    { id: 'q2', text: 'What’s something you rub vigorously until white foam comes out in a Thapar hostel?', answers: [
      a('Washing clothes', T1, ['clothes', 'laundry', 'detergent', 'surf', 'surf excel']), a('Brushing teeth', T1, ['teeth', 'toothpaste', 'brushing', 'brush teeth', 'toothbrush']), a('Washing hands', T1, ['hands', 'handwash', 'hand wash', 'liquid soap', 'soap']), a('Shampooing hair', T1, ['shampoo', 'hair', 'lathering shampoo']),
      a('Washing dishes', T2, ['dishes', 'maggi bowl', 'vim bar', 'vim', 'bowl', 'utensils']), a('Shaving foam', T2, ['shaving', 'shaving brush', 'shaving cream']), a('Scrubbing sneakers', T2, ['sneakers', 'shoes', 'white sneakers', 'white shoes']), a('Body wash on a loofah', T2, ['body wash', 'bodywash', 'loofah', 'loofa']),
      a('Scrubbing a bucket', T3, ['bucket', 'mug', 'bathroom bucket']), a('Cleaning the hostel desk', T3, ['desk', 'table', 'study table']), a('Washing a tiffin box', T3, ['tiffin', 'tiffin box', 'lunchbox', 'lunch box']), a('Scrubbing a gym towel', T3, ['gym towel', 'towel', 'yoga mat']),
      a('Frothing instant coffee', T4, ['coffee', 'instant coffee', 'beaten coffee', 'dalgona', 'frothing coffee']), a('Protein shaker', T4, ['protein shake', 'shaker', 'shaker bottle', 'protein']), a('Scrubbing ink stains', T4, ['ink', 'ink stains']), a('Helmet visor', T4, ['helmet', 'visor']),
      a('Fire extinguisher', T5, ['extinguisher']), a('Shaken soda bottle', T5, ['soda', 'sprite', 'coke', 'cold drink']), a('Whiteboard', T5, ['whiteboards', 'whiteboard cleaner']), a('Shoe whitener', T5, ['whitener', 'liquid whitener', 'shoe polish', 'polishing shoes']),
    ] },
    { id: 'q3', text: 'Name something that gets passed around a circle of guys in Hostel J at 2 AM', answers: [
      a('Game controller', T1, ['controller', 'playstation controller', 'ps controller', 'ps5 controller', 'xbox controller', 'joystick', 'gamepad']), a('Chips', T1, ['packet of chips', 'kurkure', 'lays', 'snacks']), a('Assignment answers', T1, ['assignment', 'answers', 'lab file', 'lab files']), a('Phone with a meme', T1, ['phone', 'smartphone', 'mobile', 'meme', 'memes', 'video', 'reel', 'reels']),
      a('COS Maggi', T2, ['maggi', 'noodles']), a('Laptop', T2, ['movie', 'cricket match', 'laptop for movie']), a('Bluetooth speaker', T2, ['speaker', 'aux', 'aux cable', 'jbl']), a('Cold drink', T2, ['bottle', 'water', 'water bottle', 'coke', 'soft drink']),
      a('Playing cards', T3, ['cards', 'uno', 'poker', 'deck of cards']), a('Guitar', T3), a('PYQs', T3, ['pyq', 'previous year papers', 'previous year question papers', 'question papers']), a('Pizza box', T3, ['pizza', 'late night delivery', 'dominos']),
      a('Power bank', T4, ['powerbank', 'charger', 'charging cable', 'cable']), a('Eye drops', T4, ['eyedrops']), a('Tub of ice cream', T4, ['ice cream', 'ice cream tub']), a('Headphones', T4, ['headphone', 'earphones', 'leaked song', 'beat']),
      a('Hot-water bag', T5, ['hot water bag', 'hot water bottle']), a('Rubik’s cube', T5, ['rubiks cube', 'rubik cube', 'cube']), a('Homemade laddoos', T5, ['laddoo', 'laddoos', 'laddu', 'ladoo', 'snacks from home', 'homemade snacks', 'ghar ka khana']), a('Attendance proxy sheet', T5, ['proxy', 'attendance sheet', 'attendance proxy', 'timetable', 'timetable screenshot']),
    ] },
    { id: 'q4', text: 'Name something you ride hard until you’re completely out of breath on campus', answers: [
      a('Bicycle', T1, ['cycle', 'bike', 'hero cycle', 'hero']), a('Treadmill', T1), a('Exercise bike', T1, ['stationary bike', 'stationary cycle', 'gym cycle', 'spin bike']), a('E-rickshaw', T1, ['erickshaw', 'e rickshaw', 'rickshaw', 'toto']),
      a('Academic Block stairs', T2, ['stairs', 'staircase', 'academic block']), a('Skateboard', T2, ['skywalk', 'skateboard on skywalk']), a('Scooter', T2, ['scooty', 'activa']), a('Elliptical', T2, ['cross trainer', 'crosstrainer']),
      a('Rollerblades', T3, ['inline skates', 'skates', 'roller skates']), a('Rowing machine', T3, ['rower', 'rowing']), a('Friend’s flat-tyre cycle', T3, ['flat tyre', 'flat tire', 'borrowed cycle', 'friends cycle']), a('Cycle with the seat too low', T3, ['seat too low', 'low seat']),
      a('Mechanical bull', T4, ['bull', 'carnival ride', 'saturnalia ride']), a('Kick scooter', T4), a('Luggage trolley', T4, ['trolley']), a('Cycle uphill', T4, ['uphill', 'cycle to library', 'main gate']),
      a('Swivel chair', T5, ['chair', 'office chair', 'computer lab chair']), a('Shopping cart', T5, ['cart']), a('Bouncy inflatable', T5, ['inflatable', 'bouncy castle', 'bouncy obstacle']), a('Tandem bicycle', T5, ['tandem', 'tandem cycle']),
    ] },
    { id: 'q5', text: 'Name something you blow on aggressively in a hostel room', answers: [
      a('Hot Maggi', T1, ['maggi', 'noodles']), a('Chai', T1, ['tea', 'coffee', 'hot chai', 'hot coffee']), a('Birthday candles', T1, ['candles', 'candle', 'cake']), a('Laptop keyboard', T1, ['keyboard', 'laptop', 'dust']),
      a('Balloon', T2, ['balloons']), a('Hot soup', T2, ['soup', 'milk', 'boiled milk']), a('Dusty textbooks', T2, ['textbooks', 'books', 'book', 'notes']), a('Whistle', T2),
      a('Flute', T3, ['harmonica', 'mouth organ']), a('Dandelion', T3, ['paper plane']), a('Hot paratha', T3, ['paratha', 'samosa']), a('Clogged pen nib', T3, ['pen', 'nib', 'marker', 'marker tip']),
      a('Wet nail paint', T4, ['nail paint', 'nail polish', 'glue', 'wet glue']), a('Console vent', T4, ['console', 'gaming console', 'playstation', 'ps5']), a('Hot water', T4, ['water', 'hot water mug']), a('Trumpet', T4, ['brass instrument', 'saxophone']),
      a('Air mattress', T5, ['inflatable mattress', 'pillow', 'inflatable pillow']), a('Mosquito coil ash', T5, ['mosquito coil', 'incense', 'incense stick', 'agarbatti', 'ashes']), a('Old pendrive', T5, ['pendrive', 'pen drive', 'cartridge', 'cassette', 'cd']), a('Confetti', T5, ['glitter']),
    ] },
    { id: 'q6', text: 'Name something you squeeze tightly when you’re stressed during an EST (End-Sem Test)', answers: [
      a('Pen', T1, ['pens']), a('Stress ball', T1, ['ball']), a('Water bottle', T1, ['bottle']), a('Fingers', T1, ['knuckles', 'own fingers', 'hand', 'hands']),
      a('Chips packet', T2, ['chips', 'packet', 'wrapper', 'biscuit wrapper']), a('Desk edge', T2, ['desk', 'bench', 'table']), a('Eraser', T2, ['rubber', 'sharpener']), a('Forehead', T2, ['temples', 'head']),
      a('Hoodie string', T3, ['hoodie', 'zipper', 'jacket zipper']), a('ID card lanyard', T3, ['id card', 'id', 'lanyard']), a('Coffee cup', T3, ['coffee', 'paper cup']), a('Friend’s shoulder', T3, ['shoulder', 'friend', 'roommates shoulder']),
      a('Pillow', T4), a('Cheat sheet', T4, ['cheat', 'chit', 'formula sheet']), a('Calculator', T4, ['scientific calculator']), a('Knees', T4, ['knee']),
      a('Lucky charm', T5, ['charm', 'keychain', 'key chain']), a('Lip balm', T5, ['chapstick', 'sanitizer', 'hand sanitizer']), a('Rough sheet', T5, ['rough paper', 'crumpled sheet']), a('Backpack handle', T5, ['backpack', 'bag', 'bag handle']),
    ] },
    { id: 'q7', text: 'Name something you lick or suck on while studying at 3 AM', answers: [
      a('Lollipop', T1, ['chupa chups', 'lolly']), a('Ice cubes', T1, ['ice', 'ice cube']), a('Fingers', T1, ['finger', 'bhujia', 'chips fingers']), a('Popsicle', T1, ['mango', 'chocobar', 'ice lolly', 'kulfi']),
      a('Pen cap', T2, ['pen', 'cap']), a('Hard candy', T2, ['candy', 'toffee', 'polo', 'hajmola']), a('Straw', T2, ['cold coffee straw']), a('Nutella', T2, ['peanut butter', 'spoon of nutella']),
      a('Lemon slice', T3, ['lemon', 'orange', 'orange slice']), a('Melted chocolate', T3, ['chocolate', 'chocolate wrapper']), a('Ice cream stick', T3, ['ice cream', 'popsicle stick']), a('Chapped lips', T3, ['lips', 'lip']),
      a('Cough drop', T4, ['strepsils', 'halls', 'vicks']), a('Honey', T4, ['honey sachet']), a('Elaichi', T4, ['cardamom', 'clove', 'laung']), a('Imli candy', T4, ['imli', 'tamarind', 'tamarind candy']),
      a('Envelope glue', T5, ['envelope', 'stamp']), a('Thumb', T5, ['thumb to flip pages']), a('Cupcake frosting', T5, ['frosting', 'icing', 'cupcake']), a('Peppermint toothpick', T5, ['toothpick', 'peppermint']),
    ] },
    { id: 'q8', text: 'Name something you share with your roommate that you really shouldn’t', answers: [
      a('Towel', T1), a('Comb', T1, ['hairbrush', 'hair brush', 'brush']), a('Toothpaste', T1, ['paste']), a('Socks', T1, ['underwear', 'undies', 'boxers']),
      a('Exam answers', T2, ['answers', 'quiz answers', 'online quiz']), a('Deodorant', T2, ['deo', 'roll on', 'rollon', 'perfume']), a('Razor', T2, ['trimmer', 'shaver']), a('Earphones', T2, ['airpods', 'earbuds', 'headphones']),
      a('Netflix password', T3, ['netflix', 'spotify', 'spotify password', 'ott password', 'password']), a('Blanket', T3, ['razai', 'rajai', 'quilt']), a('Lip balm', T3, ['chapstick']), a('Soap', T3, ['bathing soap', 'soap bar']),
      a('Glasses', T4, ['spectacles', 'specs', 'contacts', 'contact lens solution', 'lens solution']), a('Gym clothes', T4, ['unwashed gym clothes', 'clothes']), a('Lab assignment code', T4, ['code', 'lab code', 'assignment code']), a('Toothbrush', T4, ['tooth brush']),
      a('Toothbrush holder', T5, ['holder', 'toothbrush holder slot']), a('Room keys', T5, ['keys', 'key', 'hostel keys']), a('Wi-Fi password', T5, ['wifi', 'wi fi', 'wifi login', 'wifi credentials', 'data']), a('Eye drops', T5, ['eyedrops', 'nasal spray']),
    ] },
    { id: 'q9', text: 'Name something you sneak into a hostel room hidden under your jacket', answers: [
      a('Electric kettle', T1, ['kettle', 'induction', 'induction stove']), a('Outside food', T1, ['food', 'pizza', 'pizza box', 'dominos', 'dominos pizza']), a('A friend', T1, ['friend', 'day scholar', 'friend from another hostel', 'girlfriend', 'boyfriend']), a('Speakers', T1, ['speaker', 'gaming console', 'console', 'playstation', 'ps5']),
      a('Stray puppy', T2, ['puppy', 'kitten', 'dog', 'cat']), a('Electric iron', T2, ['iron', 'hair straightener', 'straightener']), a('Birthday cake', T2, ['cake']), a('Extra chairs', T2, ['chairs', 'chair', 'stools', 'stool']),
      a('Room heater', T3, ['heater']), a('Sandwich maker', T3, ['toaster']), a('Crate of cold drinks', T3, ['cold drinks', 'cold drink', 'energy drinks', 'red bull', 'crate']), a('Traffic cone', T3, ['cone', 'campus poster', 'poster']),
      a('Guitar', T4, ['keyboard']), a('Teddy bear', T4, ['teddy', 'gift', 'gift box']), a('Hookah', T4, ['fog machine']), a('Mess plates', T4, ['plates', 'spoons', 'mess spoons']),
      a('Mini fridge', T5, ['fridge', 'cooler']), a('Projector', T5), a('Badminton net', T5, ['net', 'sports equipment', 'gym equipment']), a('Potted plant', T5, ['plant', 'pot']),
    ] },
    { id: 'q10', text: 'Name something you get from another person while they are down on their knees at Thapar', answers: [
      a('Fake proposal', T1, ['proposal', 'ring', 'marriage proposal']), a('Shoelaces tied', T1, ['shoelaces', 'shoelace', 'laces', 'tying shoelaces']), a('Dropped ID card handed back', T1, ['id card', 'phone', 'pen', 'dropped phone']), a('Begging for attendance', T1, ['attendance', 'grace marks', 'begging', 'begging for marks']),
      a('Shoulder boost', T2, ['shoulders', 'boost', 'shoulder ride']), a('Apology', T2, ['forgiveness', 'sorry']), a('Low-angle photo', T2, ['photo', 'picture', 'faps', 'photography club']), a('Charger plugged in', T2, ['charger', 'laptop charger', 'plug']),
      a('Ball rolled back', T3, ['ball', 'football', 'cricket ball']), a('Scattered notes', T3, ['notes', 'lab sheets', 'papers']), a('Stage mic', T3, ['mic', 'microphone', 'cable']), a('Ankle taping', T3, ['first aid', 'taping', 'bandage']),
      a('Cheat sheet', T4, ['cheat', 'chit', 'calculator']), a('Rose', T4, ['chocolate', 'valentines rose']), a('Bicycle chain fixed', T4, ['bicycle chain', 'cycle chain', 'chain']), a('Crown', T4, ['sash']),
      a('Nukkad Natak dialogue', T5, ['nukkad natak', 'dialogue', 'street play']), a('Dropped AirPod', T5, ['airpod', 'airpods']), a('Shoe polish', T5, ['polish', 'touch up']), a('Water bottle', T5, ['bottle', 'water']),
    ] },
  ],
};
// Append the extra slang / crude / weird answers from more-answers.mjs.
for (const p of DEMO.prompts) for (const [tier, answer, ...aliases] of MORE[p.id] || []) p.answers.push(a(answer, tier, aliases));
// Seven prompts for a given day number, cycling through the bank.
export const promptsForDay = day => Array.from({ length: 7 }, (_, i) => DEMO.prompts[(((day - 1) * 3 + i) % DEMO.prompts.length + DEMO.prompts.length) % DEMO.prompts.length]);
