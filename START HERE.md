# Design Pipeline: start here

A step-by-step way of designing with Claude: understand how the thing is used, gather references,
try five directions side by side, narrow down, fine-tune by eye, and hand over finished files.
It works for apps and plugins, decks and graphics. Claude does the building; you pick and give notes.

## Setting up (once)

1. Download this folder and put it where you keep projects (for example
   Documents\Design Pipeline).
2. Open the Claude desktop app, go to **Code**, and choose this folder. (Or open a terminal in
   this folder and type `claude`.)
3. Type: **Set this up for me.**

Claude checks what's installed, helps you add anything missing one step at a time, asks a few
preferences, and shows you the example.

## The example: an 8-bit skin

Double-click `examples/bassline-8bit/index.html` to open it in your browser. It's a made-up
bass synth plugin, "Bassline", in five 8-bit looks next to a plain "before" version. Each one
works: drag a knob up or down, click the keys, or play with your computer keyboard (A to K, with W,
E, T, Y, U for the black keys). Its README explains each step of the run.

## Starting your own

Say what you want, for example: **"Start a design run for an 8-bit skin for my bass plugin."**
Have ready:

- a screenshot of the plugin as it is now, at 100% size;
- where the plugin's project folder is;
- what it's built with, if you know (JUCE, iPlug2, HISE, something else). If you don't, Claude can
  find out.

Claude will ask how the plugin gets used and where references should come from, then build round 1.
On each round's page, tick the ones you like, write notes, press **Copy picks**, and paste that
into the chat.
