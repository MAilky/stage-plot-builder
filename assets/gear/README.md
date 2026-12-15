# Your own gear artwork

Put your black-and-white drawings here (SVG is best; otherwise PNG at 2000 px or more
on a white or transparent background).

Draw every item **from directly above**, with its **front (the side facing the
audience) at the bottom** of the picture. Crop tight to the object so the
picture's width and height match the item's real width and depth.

Then point a library item at it in `js/library.js` by adding `img`:

```js
I('cab-412', 'Guitar cab 4×12', 'cab', 30, 14, 30, { img: 'assets/gear/cab-412.svg', inputs: [...] });
```

The drawing is stretched to the item's real size (30" × 14" here), so it always
stays true to scale. Items without `img` keep using the built-in outline drawings.

You can also add artwork without editing code: in the app, click **＋ My icon**.
