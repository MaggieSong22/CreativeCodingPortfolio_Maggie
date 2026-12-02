let handPose;
let video;
let hands = []
let song;
let fft;
let centerX;
let centerY;
let twist = 1;
let offset = 0;
let layers = 64;

function preload() {
  handPose = ml5.handPose({ 
    flipped: true 
})
  song = loadSound("music.mp3")
}




function setup() {
  createCanvas(800, 800);
  video = createCapture(VIDEO);
  video.size(640, 480);
  video.hide();

  handPose.detectStart(video, gotHands);



  fft = new p5.FFT(0.85, 512);
  fft.setInput(song);

  colorMode(HSB, 360, 100, 100, 100);
  centerX = width/2
  centerY = height/2

  noFill();
  background(0);
}

function draw() {
  background(0, 25);

 

  fft.analyze();

  let bass = fft.getEnergy("bass");
  let mid = fft.getEnergy("mid");
  let treble = fft.getEnergy("treble");


  if (hands.length>0) {
    let hand = hands[0];
    let index = hand.keypoints[8];

    let thumb = hand.keypoints[4];



    let targetX = map(index.x, 0, 640, 0, width);
    let targetY = map(index.y, 0, 480, 0, height);

    centerX = lerp(centerX, targetX, 0.08);
    centerY = lerp(centerY, targetY, 0.08);

    let distance = dist(index.x, index.y, thumb.x, thumb.y)


    let targetTwist = map(distance, 15, 160, 0.2, 5, true)
    twist = lerp(twist, targetTwist, 0.08);




  }

  let speed = map(bass, 0, 255, 0.002, 0.009);

  offset += speed;

  push();
  translate(centerX, centerY);

  

  for (let i = 0; i < layers; i++) {

    let z = (i/layers+offset)%1
    let radius = pow(z, 3)*width;

    radius = radius*map(bass, 0, 255, 0.9, 1.3);
    let rotation = z*twist+frameCount*0.005+mid*0.002
    let hue = (z*240+frameCount*0.5+treble)%360


    let alpha = sin(z*PI)*90

    stroke(hue, 85, 100, alpha);
    strokeWeight(map(z, 0, 1, 0.5, 2.5));


    beginShape();

    for (let j = 0; j<8; j++) {

      let angle = TWO_PI*j/8+rotation
      let r = radius;

      if (j%2 == 1) {
        r = r*0.72;
      }

      let wave = sin(angle*4+frameCount*0.03+z*10);
      r = r+wave*treble*0.15*z;

      let x = cos(angle)*r;
      let y = sin(angle)*r;

      vertex(x, y);



    }
    endShape(CLOSE);
  }
  pop();
}







function gotHands(results) {
  hands = results;
}

function mousePressed() {
  userStartAudio();
  if (song.isPlaying()) {
    song.pause();
  } else {
    song.loop();
  }


}
