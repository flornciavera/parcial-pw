class VideoProcessor {
    constructor(video) {
      this.video = video;
    }
  
    //Return the original video image
    getOriginal() {
      return this.video;
    }
  
    //Grayscale with 20% brightness increase
    getGrayscalePlusBrightness() {
      this.video.loadPixels();
      let img = createImage(this.video.width, this.video.height);
      img.loadPixels();
      for (let i = 0; i < this.video.pixels.length; i += 4) {
        //Get the RGB values
        let r = this.video.pixels[i + 0];
        let g = this.video.pixels[i + 1];
        let b = this.video.pixels[i + 2];
        //Calculate the grayscale value
        let gray = (r + g + b) / 3;
        //Increase brightness by 20% and cap at 255
        gray = min(gray * 1.2, 255);
        //Set the pixel color
        img.pixels[i + 0] = gray;
        img.pixels[i + 1] = gray;
        img.pixels[i + 2] = gray;
        img.pixels[i + 3] = 255;
      }
      img.updatePixels();
      return img;
    }
  
    //Returns an image with only the specified RGB channel visible.
    getChannelImage(channel) {
      this.video.loadPixels();
      let img = createImage(this.video.width, this.video.height);
      img.loadPixels();
      //Loop through each pixel and set the RGB values based on the channel
      for (let i = 0; i < this.video.pixels.length; i += 4) {
        let r = this.video.pixels[i + 0];
        let g = this.video.pixels[i + 1];
        let b = this.video.pixels[i + 2];
        //Set the pixel color based on the channel
        if (channel == 'red') {
          img.pixels[i] = r;
          img.pixels[i + 1] = 0;
          img.pixels[i + 2] = 0;
        } else if (channel == 'green') { 
          img.pixels[i] = 0;
          img.pixels[i + 1] = g;
          img.pixels[i + 2] = 0;
        } else if (channel == 'blue') {
          img.pixels[i] = 0;
          img.pixels[i + 1] = 0;
          img.pixels[i + 2] = b;
        }
        //Set the alpha channel
        img.pixels[i + 3] = 255;
      }
      //Update the image
      img.updatePixels();
      return img;
    }
  
    //Returns an image that applies a threshold to a given channel.
    getChannelThresholdImage(channel, threshold) {
      this.video.loadPixels();
      let img = createImage(this.video.width, this.video.height);
      img.loadPixels();
      //Loop through each pixel and set the RGB values based on the channel
      for (let i = 0; i < this.video.pixels.length; i += 4) {        
        let value;
        //Get the value of the channel
        if (channel == 'red') {
          value = this.video.pixels[i + 0];
          if (value > threshold) {
            img.pixels[i + 0] = 255;
          } else {
            img.pixels[i + 0] = value;
          }
          img.pixels[i + 1] = 0;
          img.pixels[i + 2] = 0;
        } else if (channel == 'green') {
          value = this.video.pixels[i + 1];
          img.pixels[i + 0] = 0;
          if (value > threshold) {
            img.pixels[i + 1] = 255;
          } else {
            //Decided to zero out the green channel if the threshold is exceeded to show 
            //a variation of the threshold
            img.pixels[i + 1] = 0;
          }
          img.pixels[i + 2] = 0;
        } else if (channel == 'blue') {
          value = this.video.pixels[i + 2];
          img.pixels[i] = 0;
          img.pixels[i + 1] = 0;
          if (value > threshold) {
            img.pixels[i + 2] = 255;
          } else {
            img.pixels[i + 2] = value;
          }
        }
        //Set the alpha channel
        img.pixels[i + 3] = 255;
      }
      img.updatePixels();
      return img;
    }
  
    //Converts the image to HSV color space
    getHSVImage() {
      this.video.loadPixels();
      //Create an image to store the HSV values
      let img = createImage(this.video.width, this.video.height);
      img.loadPixels();
      for (let i = 0; i < this.video.pixels.length; i += 4) {
        //Normalize RGB values from 0-1
        let r = this.video.pixels[i + 0] / 255;
        let g = this.video.pixels[i + 1] / 255;
        let b = this.video.pixels[i + 2] / 255;
        //Find the maximum and minimum RGB values
        let maxVal = max(r, g, b);
        let minVal = min(r, g, b);
        let delta = maxVal - minVal;
        //Calculate Hue
        let H = 0;
        if (delta !== 0) {
          if (maxVal == r) {
            H = 60 * (((g - b) / delta) % 6);
          } else if (maxVal == g) {
            H = 60 * (((b - r) / delta) + 2);
          } else {
            H = 60 * (((r - g) / delta) + 4);
          }
        }
        //Normalize Hue to 0-360
        if (H < 0) {
          H += 360;
        }
        //Normalize Hue to 0-255
        H = (H / 360) * 255;
        //Calculate Saturation
        let S;
        if (maxVal == 0) {
          S = 0;
        } else {
          S = (delta / maxVal) * 255;
        } 
        //Calculate Value
        let V = maxVal * 255;
        //Set the HSV values in the image
        img.pixels[i + 0] = H;
        img.pixels[i + 1] = S;
        img.pixels[i + 2] = V;
        img.pixels[i + 3] = 255;
      }
      //Update the image
      img.updatePixels();
      return img;
    }
  
    // Converts the image to CIE L*a*b* color space
    getCielabImage() {
      this.video.loadPixels();
      //Create an image to store the CIE L*a*b* values
      let img = createImage(this.video.width, this.video.height);
      img.loadPixels();
      for (let i = 0; i < this.video.pixels.length; i += 4) {
        //Standard RGB to XYZ conversion
        //Normalize RGB values from 0-1
        let r = this.video.pixels[i] / 255;
        let g = this.video.pixels[i + 1] / 255;
        let b = this.video.pixels[i + 2] / 255;
        //Apply gamma correction
        if (r > 0.04045) {
          r = pow((r + 0.055) / 1.055, 2.4);
        } else {
          r = r / 12.92;
        }
        if (g > 0.04045) {
          g = pow((g + 0.055) / 1.055, 2.4);
        } else {
          g = g / 12.92;
        }
        if (b > 0.04045) {
          b = pow((b + 0.055) / 1.055, 2.4);
        } else {
          b = b / 12.92;
        }
        //RGB to XYZ conversion
        let X = r * 0.4124564 + g * 0.3575761 + b * 0.1804375;
        let Y = r * 0.2126729 + g * 0.7151522 + b * 0.0721750;
        let Z = r * 0.0193339 + g * 0.1191920 + b * 0.9503041;
        //XYZ to CIE L*a*b* conversion
        //Normalize XYZ values from 0-1 using D65 XYZ reference
        X = X / 0.95047;
        Y = Y / 1.00000;
        Z = Z / 1.08883;
        //Apply the linear function
        if (X > 0.008856) {
          X = pow(X, 1/3);
        } else {
          X = (7.787 * X) + (16 / 116);
        } 
        if (Y > 0.008856) {
          Y = pow(Y, 1/3);
        } else {
          Y = (7.787 * Y) + (16 / 116);
        }
        if (Z > 0.008856) {
          Z = pow(Z, 1/3);
        } else {
          Z = (7.787 * Z) + (16 / 116);
        }
        //Calculate L*, a*, and b*
        let L = (116 * Y) - 16;
        let a = 500 * (X - Y);
        let bVal = 200 * (Y - Z);
        //Map the values to 0-255
        L = map(L, 0, 100, 0, 255);
        a = map(a, -128, 127, 0, 255);
        bVal = map(bVal, -128, 127, 0, 255);
        //Set the CIE L*a*b* values in the image
        img.pixels[i + 0] = L;
        img.pixels[i + 1] = a;
        img.pixels[i + 2] = bVal;
        img.pixels[i + 3] = 255;
      }
      img.updatePixels();
      return img;
    }
  
    //Apply thresholding to the HSV image
    getHSVThresholdImage(threshold) {
      //Get the HSV image
      let img = this.getHSVImage();
      img.loadPixels();
      for (let i = 0; i < img.pixels.length; i += 4) {
        if (img.pixels[i + 0] < threshold) {
          img.pixels[i + 0] = 0;
        }
        if (img.pixels[i + 1] < threshold) {
          img.pixels[i + 1] = 0;
        }
        if (img.pixels[i + 2] < threshold) {
          img.pixels[i + 2] = 0;
        }
      }
      img.updatePixels();
      return img;
    }
  
    //Apply thresholding to the CIE L*a*b* image
    getCielabThresholdImage(threshold) {
      //Get the CIE L*a*b* image
      let img = this.getCielabImage();
      img.loadPixels();
      for (let i = 0; i < img.pixels.length; i += 4) {
        if (img.pixels[i + 0] < threshold) {
          img.pixels[i + 0] = 0;
        }
        if (img.pixels[i + 1] < threshold) {
          img.pixels[i + 1] = 0;
        }
        if (img.pixels[i + 2] < threshold) {
          img.pixels[i + 2] = 0;
        }
      }
      img.updatePixels();
      return img;
    }
  }