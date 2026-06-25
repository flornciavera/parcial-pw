//Class to display a video panel with a label
class videoPanel {
    constructor(x, y, w, h, label) {
      this.x = x;
      this.y = y;
      this.w = w;
      this.h = h;
      this.label = label;
    }
    //Draw the video panel with a label
    draw(img) {
      image(img, this.x, this.y, this.w, this.h);
      fill(255);
      textSize(8);
      text(this.label, this.x + 25, this.y + this.h + 8);
    }
  }