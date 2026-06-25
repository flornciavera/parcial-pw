//Class to handle face detection and per-face filtering
class FaceProcessor {
    constructor(detector, faceImage) {
      this.detector = detector;
      this.faceImage = faceImage; //p5.Image holding the copied video frame
      this.faces = []; //Array of detected faces
      this.floatingFaces = []; //Array of floating faces
      this.lastFloatTime = 0; //Time of last floating face added
      this.floatingInterval = 250; //Time between floating face additions
    }
  
    //Copy the current video frame and detect faces
    update(video) {
      this.faceImage.copy(video, 0, 0, video.width, video.height, 0, 0, video.width, video.height);
      this.faces = this.detector.detect(this.faceImage.canvas);
    }
  
    //Apply a filter to each detected face region based on toggles
    applyFilters({ grayscale, hsv, blur, pixelate, floating }) {
      for (let i = 0; i < this.faces.length; i++) {
        let face = this.faces[i];
        if (face[4] > 4) {
          //Extract the face region from the face image and floor the coordinates to ensure integer values
          let faceRegion = this.faceImage.get(Math.floor(face[0]), 
                                              Math.floor(face[1]), 
                                              Math.floor(face[2]), 
                                              Math.floor(face[3]));
          //Apply the selected filters to the face region
          //Grayscale
          if (grayscale) {
            faceRegion.loadPixels();
            //Loop through each pixel and convert to grayscale
            let h = faceRegion.height;
            let w = faceRegion.width;
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                //Get the index of the current pixel
                let j = (y * w + x) * 4;
                //Get the RGB values of the current pixel
                let r = faceRegion.pixels[j + 0];
                let g = faceRegion.pixels[j + 1];
                let b = faceRegion.pixels[j + 2];
                //Calculate the grayscale value
                let gray = (r + g + b) / 3;
                //Set the RGB values to the grayscale value
                faceRegion.pixels[j + 0] = gray;
                faceRegion.pixels[j + 1] = gray;
                faceRegion.pixels[j + 2] = gray;
                faceRegion.pixels[j + 3] = 255;
              }
            }
            //Update the pixels of the face region
            faceRegion.updatePixels();
          }/* HSV */ else if (hsv) {
            faceRegion.loadPixels();
            //Loop through each pixel and convert to HSV
            for (let j = 0; j < faceRegion.pixels.length; j += 4) {
              //Get the RGB values and Normalize to 0-1
              let r = faceRegion.pixels[j + 0] / 255;
              let g = faceRegion.pixels[j + 1] / 255;
              let b = faceRegion.pixels[j + 2] / 255;
              //Find the maximum and minimum RGB values
              let maxVal = max(r, g, b);
              let minVal = min(r, g, b);
              let delta = maxVal - minVal;
              //Calculate the Hue
              let H = 0;
              if (delta !== 0) {
                if (maxVal === r) {
                  H = 60 * (((g - b) / delta) % 6);
                } else if (maxVal === g) {
                  H = 60 * (((b - r) / delta) + 2);
                } else {
                  H = 60 * (((r - g) / delta) + 4);
                }
              }
              if (H < 0) {
                H += 360;
              }
              //Normalize Hue to 0-255
              H = (H / 360) * 255;
              //Calculate Saturation
              let S;
              if (maxVal === 0) {
                S = 0;
              } else {
                S = (delta / maxVal) * 255;
              }
              //Calculate Value
              let V = maxVal * 255;
              //Set the HSV values in the image
              faceRegion.pixels[j + 0] = H;
              faceRegion.pixels[j + 1] = S;
              faceRegion.pixels[j + 2] = V;
              faceRegion.pixels[j + 3] = 255;
            }
            faceRegion.updatePixels();
          }/* Gaussian Blur */ else if (blur) {
            faceRegion.loadPixels();
            //Set the blur size
            let blurSize = 3;
            //Get tje width and height of the face region
            let w = faceRegion.width;
            let h = faceRegion.height; 
            //Loop through each pixel in the face region
            for (let y = 0; y < h; y++) {
              for (let x = 0; x < w; x++) {
                //initiialize the sums of the RGB values and the count of neighboring pixels
                let rSum = 0, gSum = 0, bSum = 0, count = 0;
                //Loop through each neighboring pixel around the current pixel defined by blurSize
                for (let ky = -blurSize; ky <= blurSize; ky++) {
                  for (let kx = -blurSize; kx <= blurSize; kx++) {
                    //Calculate the neighboring pixel coordinates
                    let nx = x + kx;
                    let ny = y + ky;
                    //Check if the neighboring pixel is within the bounds of the face region
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                      //Calculate the index of the neighboring pixels
                      let index =(ny * w + nx) * 4;
                      //Add the RGB values of the neighboring pixel
                      rSum += faceRegion.pixels[index + 0];
                      gSum += faceRegion.pixels[index + 1];
                      bSum += faceRegion.pixels[index + 2];
                      //Increment the count of neighboring pixels
                      count++;
                     
                    }
                  }
                }
                //Calculate the average RGB values of the neighboring pixels by dividing by the count of the neighbors
                let i = (y * w + x) * 4;
                faceRegion.pixels[i + 0] = rSum / count;//Set the new red value
                faceRegion.pixels[i + 1] = gSum / count;//Set the new green value
                faceRegion.pixels[i + 2] = bSum / count;//Set the new blue value
                faceRegion.pixels[i + 3] = 255;//Set the alpha value to 255
              }
            }         
            faceRegion.updatePixels();
          } /*Pixelate Face Region 5x5*/else if (pixelate) {   
            //Load the current pixel data from the faceRegion image for editing               
            faceRegion.loadPixels();
            //Define the number of blocks in columns and rows for pixelation effect
            let blockCols = 5;
            let blockRows = 5;
            //Calculate the width and height of each block
            let pixelSizeX = Math.floor(faceRegion.width / blockCols); 
            let pixelSizeY = Math.floor(faceRegion.height / blockRows);
            // Loop over rows first (y), then columns (x)
            for (let y = 0; y < faceRegion.height; y += pixelSizeY) {
              for (let x = 0; x < faceRegion.width; x += pixelSizeX) {
                // Initialize the sum of the RGB values for the current block and a counter
                let rSum = 0;
                let gSum = 0;
                let bSum = 0; 
                let count = 0;
          
                //Loop over each pixel in the current block to calculate the average RGB values
                for (let dy = 0; dy < pixelSizeY; dy++) {
                  for (let dx = 0; dx < pixelSizeX; dx++) {
                    let xPos = x + dx;
                    let yPos = y + dy;
                    //Check if the pixel is within the bounds of the image
                    if (xPos < faceRegion.width && yPos < faceRegion.height) {
                      //Calculate the index for the current pixel in the pixel array
                      let pixelIndex = (xPos + yPos * faceRegion.width) * 4;
                      //Add the RGB values of the current pixel to the sums
                      rSum += faceRegion.pixels[pixelIndex + 0];
                      gSum += faceRegion.pixels[pixelIndex + 1];
                      bSum += faceRegion.pixels[pixelIndex + 2];
                      count++;
                    }
                  }
                }
                //If there are pixels in the block, calculate the average RGB values
                if(count > 0) {
                let avgR = rSum / count;
                let avgG = gSum / count;
                let avgB = bSum / count;

                //Loop again over the pixels in the block 
                for (let dy = 0; dy < pixelSizeY; dy++) {
                  for (let dx = 0; dx < pixelSizeX; dx++) {
                    let xPos = x + dx;
                    let yPos = y + dy;
                    //Set the RGB values to the average values
                    let pixelIndex = (xPos + yPos * faceRegion.width) * 4;
                    faceRegion.pixels[pixelIndex + 0] = avgR;
                    faceRegion.pixels[pixelIndex + 1] = avgG;
                    faceRegion.pixels[pixelIndex + 2] = avgB;
                    faceRegion.pixels[pixelIndex + 3] = 255;
                    
                    }
                  }
                } 
              }
            }
            //Update the faceRegion image to reflect the pixelated effect
            faceRegion.updatePixels();
            //Floating Faces effect
          } else if (floating){
            //Get the current time in milliseconds
            let currentTime = millis();
            //Check if the time since the last floating face was added is greater than the floating interval
            if (currentTime - this.lastFloatTime >= this.floatingInterval){
              //Capture the current face region as an image
              let floatImg = faceRegion.get();
              //Create a new floating face object with random position and velocity
              let floatFace = {
                img: floatImg,
                x: random(width - floatImg.width),
                y: random(height - floatImg.height),
                dx: random(-1, 1),
                dy: random(-1, 1),
              };
              //Limit the number of floating faces to 50 and  remove the oldest one if necessary
              if (this.floatingFaces.length >= 50) {
                this.floatingFaces.shift();
              }
              //Add the new floating face to the array
              this.floatingFaces.push(floatFace);
              //Update the last time a floating face was added
              this.lastFloatTime = currentTime;
          }
            //Loop through the floating faces and update their position and draw them
            for (let i = 0; i < this.floatingFaces.length; i++) {
              let f = this.floatingFaces[i];
              //Move the face by its velocity
              f.x += f.dx;
              f.y += f.dy;
              //Check if the face is off canvas and reverses direction
              if (f.x < 0 || f.x > width - f.img.width) {
                f.dx *= -1;
              }
              if (f.y < 0 || f.y > height - f.img.height) {
                f.dy *= -1;
              } 
              //Draw the face image at its current position
              image(f.img, f.x, f.y);
                
            }          
          }         
          //Copy the processed face back onto the face image
          this.faceImage.copy(faceRegion, 0, 0, faceRegion.width, faceRegion.height,
                              face[0], face[1], faceRegion.width, faceRegion.height);
        }
      }
    }
  
    //Draw the face image with detection rectangles overlaid.
    draw(x, y, dispW, dispH) {
      //Draw the face image at the specified position and size
      image(this.faceImage, x, y, dispW, dispH);
      //Save the current drawing state
      push();
      //Set the stroke properties for drawing the detection rectangles
      strokeWeight(2);
      stroke(255);
      noFill();
      //Loop through the detected faces and draw a rectangle around each face
      for (let i = 0; i < this.faces.length; i++) {
        let face = this.faces[i];
        if (face[4] > 4) {
          //Offset the face coordinates by the drawing position (x,y)
          rect(face[0] + x, face[1] + y, face[2], face[3]);
        }
      }
      //Restore the previous drawing state
      pop();
      //Draw the text "Face Detection" at the bottom of the image
      fill(255);
      textSize(10);
      text("Face Detection", x + 40, y + dispH + 8 );
    }
  }