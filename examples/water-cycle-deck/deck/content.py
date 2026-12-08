"""The lesson's words: the same in every direction. Teacher talk goes in the notes, not on the slide.

Each slide: kind (which layout and drawing), the words on it, and the speaker notes.
"""

STAGES = [
    {"n": 1, "word": "Evaporation",
     "line": "The sun warms water. It turns into water vapour, a gas you can't see, and rises."},
    {"n": 2, "word": "Condensation",
     "line": "High up, the air is cold. The vapour cools into tiny drops of water, and they make clouds."},
    {"n": 3, "word": "Precipitation",
     "line": "The drops join up and get heavy. They fall as rain, snow, sleet or hail."},
    {"n": 4, "word": "Collection",
     "line": "Water runs into rivers, lakes and the sea, or soaks into the ground. Then it goes round again."},
]

TITLE = {"kind": "title", "title": "The water cycle",
         "sub": "Where rain comes from, and where it goes",
         "notes": "About 45 minutes. You need: the 'label the diagram' sheet (slide 5 printed), "
                  "a clear plastic bag, water and tape if you do the bag activity."}

HOOK = {"kind": "question", "title": "A puddle dries up on a sunny day. Where does the water go?",
        "sub": "Talk to your partner for one minute.",
        "notes": "Take three or four answers. Don't correct yet: come back to this question after "
                 "slide 4. Listen for 'into the air' and 'the sun dries it'."}

OVERVIEW = {"kind": "overview", "title": "Round and round it goes",
            "notes": "Point to each number in turn. The water on Earth today is the same water that "
                     "was here when the dinosaurs lived: it keeps going round."}

ACTIVITY = {"kind": "label", "title": "Label the diagram",
            "bank": ["evaporation", "condensation", "precipitation", "collection"],
            "notes": "Print this slide as the worksheet: it works in black and white. Pupils write the "
                     "word for each number. Answers: 1 evaporation, 2 condensation, 3 precipitation, "
                     "4 collection."}

CHECK = {"kind": "check", "title": "Quick check",
         "items": ["What makes water evaporate?", "What is a cloud made of?",
                   "Name two kinds of precipitation."],
         "notes": "Answers: 1 heat from the sun. 2 tiny drops of water (or ice). 3 any two of rain, "
                  "snow, sleet, hail."}


def stage(n):
    s = STAGES[n - 1]
    return {"kind": "stage", "stage": n, "title": s["word"], "body": s["line"],
            "notes": {1: "Back to the puddle: the sun's heat turned it into vapour. Washing on a line "
                         "dries the same way.",
                      2: "A cold can from the fridge gets wet on the outside: that's condensation. "
                         "Breathe on a cold window to see it.",
                      3: "Which kind falls depends on how cold the air is on the way down.",
                      4: "Some water stays underground for thousands of years. Some is back in the sea "
                         "in a few days."}[n]}


WATER = {"kind": "water", "title": "Where is Earth's water?",
         "lead": "If Earth's water filled 100 buckets:",
         "parts": [(97, "sea", "97 are salty sea"), (2, "ice", "2 are frozen ice"),
                   (1, "fresh", "1 is fresh water: in the ground, lakes and rivers")],
         "notes": "The numbers are rounded: about 97 parts in 100 are salty sea, about 2 are ice at the "
                  "poles and in glaciers, and about 1 is fresh water we can reach, most of it under the "
                  "ground. Ask: why do we need to look after fresh water?"}

STEPS = {"kind": "steps", "title": "Water cycle in a bag",
         "steps": ["Draw a sun and sea on a bag.", "Add water. Seal it.",
                   "Tape it to a sunny window.", "Wait one hour."],
         "notes": "You need, for each group: a zip-lock bag, a little water (a drop of blue food "
                  "colouring helps), a marker and tape. After an hour, look for mist and drops near the "
                  "top of the bag (condensation), drops running down the sides (precipitation) and the "
                  "water at the bottom (collection). The sun's warmth did the evaporation."}

WORDS = {"kind": "words", "title": "Three more words",
         "items": [(1, "Transpiration", "Plants give off water vapour from their leaves."),
                   (4, "Runoff", "Rain flows over the ground into rivers."),
                   (4, "Infiltration", "Water soaks down into the soil.")],
         "notes": "Transpiration is part of evaporation (stage 1): a big tree can give off hundreds of "
                  "litres of water on a hot day. Runoff and infiltration are the two ways water is "
                  "collected (stage 4): over the ground, or down into it."}

QUIZ = {"kind": "check", "title": "Quick quiz",
        "items": ["What makes water evaporate?", "What is a cloud made of?",
                  "Name two kinds of precipitation.", "Where does runoff go?",
                  "Why does a cold can get wet?"],
        "notes": "Answers: 1 heat from the sun. 2 tiny drops of water (or ice). 3 any two of rain, snow, "
                 "sleet, hail. 4 into streams, rivers, lakes and the sea. 5 water vapour in the air "
                 "cools on the cold can and condenses into drops."}

# Round 1: six slides that between them use every layout the full deck needs.
ROUND1 = [TITLE, HOOK, OVERVIEW, stage(1), ACTIVITY, CHECK]

# Round 2: the slides that test a look hardest: a stage, the busiest content slides (a chart, the
# activity, extra words, a five-question quiz), the question and the worksheet.
ROUND2 = [TITLE, HOOK, OVERVIEW, stage(2), WATER, STEPS, WORDS, ACTIVITY, QUIZ]


# ---------------------------------------------------------------- the final deck
# The same lesson as the before (its 15 slides: title, objectives, warm-up, what the cycle is, the
# big picture, four stages, where Earth's water is, why it matters, the bag activity, vocabulary,
# a quiz, an exit ticket), nothing dropped. Reworded and split to the rules: 30 words a slide at
# most, the teacher's talk in the notes, the quiz answers on their own slide.

GOALS = {"kind": "list", "title": "Today's goals", "numbered": True,
         "items": ["Name the four stages.", "Say what the sun and gravity do.",
                   "Say where Earth's water is.", "Link the water cycle to weather."],
         "notes": "Read these out, then come back to them at the end: can pupils do each one?"}

WHAT = {"kind": "list", "title": "What is the water cycle?",
        "items": ["Water keeps moving: from sea to air to land, and back again.",
                  "The sun lifts it up. Gravity pulls it down."],
        "notes": "It has no start and no end. The water on Earth today is the same water the "
                 "dinosaurs drank: it just keeps going round."}

MATTERS = {"kind": "list", "title": "Why does it matter?",
           "items": [("Fresh water:", "every living thing needs it."),
                     ("Weather:", "it makes clouds, rain and storms."),
                     ("Land:", "rivers carve out valleys."),
                     ("Climate:", "it moves heat around Earth.")],
           "notes": "Ask for an example of each from where we live: a river, a storm, a drought."}

NEED = {"kind": "list", "title": "What you need",
        "items": ["A zip-lock bag", "Some water (blue colouring helps)", "A marker pen", "Tape"],
        "notes": "One bag per group of three or four. A drop of blue food colouring makes the water "
                 "easier to see. Use a window that gets sun for at least an hour."}

LOOK = {"kind": "look", "title": "What to look for",
        "items": [(1, "Water warms up: evaporation."),
                  (2, "Mist and drops at the top: condensation."),
                  (3, "Drops running down the sides: precipitation."),
                  (4, "Water at the bottom: collection.")],
        "notes": "Leave this up while the bags are on the window. Look again tomorrow: the cycle "
                 "keeps going as long as the sun shines on the bag."}

WALL = {"kind": "wall", "title": "Key words",
        "groups": [(1, "evaporation, transpiration"), (2, "condensation"), (3, "precipitation"),
                   (4, "collection, runoff, infiltration")],
        "notes": "A word wall: each word sits with its stage. Point to a word and ask a pupil to "
                 "explain it in their own words."}

ANSWERS = {"kind": "list", "title": "Quiz answers", "numbered": True,
           "items": ["Heat from the sun.", "Tiny drops of water.", "Rain, snow, sleet or hail.",
                     "Into rivers, lakes and the sea.", "Vapour cools on it into drops."],
           "notes": "Pupils mark their own or a partner's. For 5, link back to condensation."}

EXIT = {"kind": "list", "title": "Exit ticket", "numbered": True,
        "items": ["Draw the water cycle with all four stages.",
                  "Explain where the puddle went.",
                  "Write one question you still have."],
        "notes": "On a sticky note or the back of the worksheet, before they leave. Questions in 3 "
                 "can start the next lesson."}

FINAL = [TITLE, GOALS, HOOK, WHAT, OVERVIEW, stage(1), stage(2), stage(3), stage(4), WORDS, WATER,
         MATTERS, NEED, STEPS, LOOK, WALL, ACTIVITY, QUIZ, ANSWERS, EXIT]
