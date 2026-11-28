// Pixel-art Thapar (TIET, Patiala) skyline on the far shore of the home scene.
// Everything is drawn on a unit grid: (x, y) are units from `ox`, y counts up from the ground line.
const BRICK='#a3412c',BRICK_DARK='#7d2f20',BRICK_SHADE='#8c3624',TRIM='#efe3cc',WIN='#ffd98a',WIN_DARK='#3a1d1a',
  GLASS='#7fc4dc',GLASS_DARK='#3f7f9a',CONCRETE='#d8d2c4',GRASS='#3d7a3f',GRASS_DARK='#2c5e30',LEAF='#2f6b37',LEAF_LIGHT='#4a8f48',TRUNK='#4b3222';

export function drawCampus(c,w,sea,mobile){
  const s=mobile?2:Math.max(2,w/560),ground=Math.round(sea)+2;
  // Snap both edges to whole pixels so a fractional scale never blurs the pixel art.
  const rect=(ox,x,y,width,height,color)=>{const x0=Math.round(ox+x*s),x1=Math.round(ox+(x+width)*s),y0=Math.round(ground-(y+height)*s),y1=Math.round(ground-y*s);c.fillStyle=color;c.fillRect(x0,y0,x1-x0,y1-y0)};
  const tree=(ox,x,size)=>{rect(ox,x,0,2,size*.6|0,TRUNK);const r=size;for(let i=0;i<r;i++){const half=Math.round(Math.sqrt(Math.max(0,(r/2)**2-(i-r/2)**2))*1.25);rect(ox,x+1-half,(size*.5|0)+i,half*2,1,i>r*.55?LEAF_LIGHT:LEAF)}};

  // Far bank of grass along the whole horizon.
  c.fillStyle=GRASS_DARK;c.fillRect(0,ground-4*s,w,4*s+8);c.fillStyle=GRASS;c.fillRect(0,ground-4*s,w,s);

  // Main building, centred right of the boat.
  const mx=w*(mobile?.6:.73);
  const windows=(ox,from,to,rows)=>{for(const y of rows)for(let x=from;x<=to-2;x+=5){rect(ox,x,y,2,4,WIN_DARK);rect(ox,x,y+4,2,1,WIN_DARK);if(((x*7+y)%3)===0)rect(ox,x,y+1,2,2,WIN)}};
  for(const side of[-1,1]){const x0=side<0?-78:60;rect(mx,x0,4,18,18,BRICK_SHADE);rect(mx,x0,21,18,1,TRIM);windows(mx,x0+3,x0+17,[8,14])}
  rect(mx,-60,4,120,28,BRICK);rect(mx,-60,4,120,2,BRICK_DARK);rect(mx,-61,31,122,1,TRIM);rect(mx,-60,18,120,1,TRIM);
  windows(mx,-57,-12,[8,21]);windows(mx,13,58,[8,21]);
  // Central clock tower.
  rect(mx,-10,4,20,50,BRICK);rect(mx,-10,4,2,50,BRICK_DARK);rect(mx,-11,53,22,1,TRIM);rect(mx,-11,31,22,1,TRIM);
  rect(mx,-4,4,8,10,WIN_DARK);rect(mx,-3,14,6,1,WIN_DARK);rect(mx,-5,14,10,1,TRIM); // arched entrance
  rect(mx,-4,22,2,5,WIN);rect(mx,2,22,2,5,WIN);
  rect(mx,-5,37,10,10,TRIM);rect(mx,-4,38,8,8,'#fff8ea');rect(mx,0,42,1,3,'#2a1712');rect(mx,0,42,3,1,'#2a1712'); // clock
  for(let i=0;i<7;i++)rect(mx,-9+i,54+i,18-i*2,1,i%2?BRICK_DARK:BRICK); // pyramid roof
  rect(mx,0,61,1,8,'#2a1712');rect(mx,1,67,5,1,'#ff9933');rect(mx,1,66,5,1,'#ffffff');rect(mx,1,65,5,1,'#138808'); // tricolour

  // Modern glass learning centre to the right.
  const lx=mx+(mobile?96:100)*s;
  rect(lx,0,4,34,30,CONCRETE);rect(lx,0,4,34,2,'#9c968a');
  for(let y=8;y<32;y+=5)rect(lx,2,y,30,3,GLASS_DARK);for(let y=8;y<32;y+=5)for(let x=2;x<32;x+=6)rect(lx,x,y+1,4,1,GLASS);
  for(let i=0;i<8;i++)rect(lx,-4+i,34+i,38-i*2,1,i%2?'#c9c2b2':CONCRETE); // angled roof
  rect(lx,34,4,14,18,BRICK);rect(lx,34,21,14,1,TRIM);windows(lx,36,47,[8,14]);

  // Hostels/brick blocks to the left, partly behind the boat.
  const hx=mx-(mobile?120:150)*s;
  rect(hx,0,4,26,22,BRICK_SHADE);rect(hx,0,25,26,1,TRIM);windows(hx,3,25,[8,15]);
  rect(hx,-22,4,20,16,BRICK);rect(hx,-22,19,20,1,TRIM);windows(hx,-19,-3,[9]);

  // Trees along the bank.
  for(const[ox,x,size]of[[mx,-92,12],[mx,-84,9],[mx,80,11],[mx,90,8],[lx,52,13],[lx,62,9],[hx,30,10],[hx,-30,11],[hx,-40,8],[lx,76,11]])tree(ox,x,size);
  if(!mobile)for(const[x,size]of[[w*.04,12],[w*.09,9],[w*.95,11],[w*.99,8]])tree(x,0,size);
}
