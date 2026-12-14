// High-DPI procedural editorial cover & archival card generator
// Ensures 100% zero-404 local visual rendering for secondary timeline artifacts.

const artCache = new Map<string, string>();

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function addFilmGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.08) {
  ctx.save();
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.restore();
}

export type ProceduralArtId =
  | 'cangri_cover'
  | 'gasolina_cover'
  | 'barrio_medallion'
  | 'retro_car_2004'
  | 'cartel_2007'
  | 'prestige_2012'
  | 'despacito_car_2017'
  | 'legendaddy_goat_2022'
  | 'person_of_year_2026';

export function getProceduralArt(id: ProceduralArtId): string {
  if (typeof document === 'undefined') return '';
  const cached = artCache.get(id);
  if (cached) return cached;

  const [canvas, ctx] = makeCanvas(640, 640);

  switch (id) {
    case 'cangri_cover': {
      // Warm sepia/red El Cangri.com archival album cover
      const grad = ctx.createLinearGradient(0, 0, 640, 640);
      grad.addColorStop(0, '#5B1A12');
      grad.addColorStop(0.5, '#A83A28');
      grad.addColorStop(1, '#260B08');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 640);

      // Stylized spotlight halo
      const rad = ctx.createRadialGradient(320, 260, 20, 320, 280, 280);
      rad.addColorStop(0, 'rgba(245, 205, 140, 0.55)');
      rad.addColorStop(1, 'rgba(245, 205, 140, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, 640, 640);

      // Abstract portrait silhouette
      ctx.fillStyle = '#1D0906';
      ctx.beginPath();
      ctx.arc(320, 250, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(150, 640);
      ctx.quadraticCurveTo(320, 340, 490, 640);
      ctx.fill();

      // Chrome Sunglasses reflection
      ctx.fillStyle = '#F0D59B';
      ctx.fillRect(256, 224, 54, 24);
      ctx.fillRect(330, 224, 54, 24);
      ctx.fillRect(310, 232, 20, 5);

      ctx.fillStyle = '#F7EFE0';
      ctx.font = '900 54px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DADDY YANKEE', 320, 505);
      ctx.fillStyle = '#E8EC26';
      ctx.font = '800 32px sans-serif';
      ctx.fillText('EL CANGRI.COM', 320, 558);
      break;
    }

    case 'gasolina_cover': {
      // High-contrast halftone cream/black Gasolina vinyl single sleeve
      ctx.fillStyle = '#E6DFD1';
      ctx.fillRect(0, 0, 640, 640);

      // Bold angled red-black racing stripes
      ctx.fillStyle = '#181818';
      ctx.fillRect(0, 120, 640, 440);

      // Nozzle / emblem abstract silhouette
      ctx.strokeStyle = '#ECE8DE';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(320, 340, 118, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#D93326';
      ctx.beginPath();
      ctx.moveTo(280, 270);
      ctx.lineTo(380, 340);
      ctx.lineTo(280, 410);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#141414';
      ctx.font = '900 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GASOLINA', 320, 96);
      ctx.fillStyle = '#ECE8DE';
      ctx.font = '700 22px sans-serif';
      ctx.fillText('BARRIO FINO · 2004', 320, 608);
      break;
    }

    case 'barrio_medallion': {
      // Metallic silver Barrio Fino crest medallion on chain
      ctx.fillStyle = '#C7C3B8';
      ctx.fillRect(0, 0, 640, 640);
      const bg = ctx.createRadialGradient(320, 320, 30, 320, 320, 360);
      bg.addColorStop(0, '#EBE7DE');
      bg.addColorStop(1, '#8D897E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 640, 640);

      // Chain links top
      ctx.strokeStyle = '#4A4843';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(210, 0);
      ctx.lineTo(310, 200);
      ctx.moveTo(430, 0);
      ctx.lineTo(330, 200);
      ctx.stroke();

      // Heavy silver circular pendant
      const metal = ctx.createLinearGradient(170, 190, 470, 510);
      metal.addColorStop(0, '#F5F5F5');
      metal.addColorStop(0.5, '#9A9A9A');
      metal.addColorStop(1, '#3D3D3D');
      ctx.fillStyle = metal;
      ctx.beginPath();
      ctx.arc(320, 360, 165, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#2B2B2B';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(320, 360, 144, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1F1F1F';
      ctx.font = '900 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BARRIO', 320, 350);
      ctx.fillText('FINO', 320, 402);
      ctx.font = '700 20px sans-serif';
      ctx.fillText('EL CARTEL', 320, 444);
      break;
    }

    case 'retro_car_2004': {
      // Classic 80s hatchback street shot
      const sky = ctx.createLinearGradient(0, 0, 0, 640);
      sky.addColorStop(0, '#D4CFC4');
      sky.addColorStop(0.55, '#999488');
      sky.addColorStop(1, '#2E2D2A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 640, 640);

      // Garage door horizontal lines
      ctx.strokeStyle = 'rgba(30,30,30,0.18)';
      ctx.lineWidth = 4;
      for (let y = 40; y < 340; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(640, y);
        ctx.stroke();
      }

      // Retro white coupe silhouette
      ctx.fillStyle = '#ECE9E1';
      ctx.fillRect(80, 260, 480, 180);
      ctx.fillStyle = '#1E2128';
      ctx.fillRect(110, 210, 340, 75);
      // Taillights
      ctx.fillStyle = '#D93326';
      ctx.fillRect(102, 300, 90, 34);
      ctx.fillRect(448, 300, 90, 34);
      // License plate
      ctx.fillStyle = '#F2C94C';
      ctx.fillRect(265, 315, 110, 44);
      ctx.fillStyle = '#181818';
      ctx.font = '800 22px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PR-2004', 320, 344);
      break;
    }

    case 'cartel_2007': {
      // Big Boss 2007 white hood coupe + sunglasses
      const g = ctx.createLinearGradient(0, 0, 640, 640);
      g.addColorStop(0, '#0E2447');
      g.addColorStop(0.6, '#1B3E78');
      g.addColorStop(1, '#081224');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 640, 640);

      // White sports car hood perspective
      ctx.fillStyle = '#F0EEE8';
      ctx.beginPath();
      ctx.moveTo(0, 420);
      ctx.lineTo(640, 340);
      ctx.lineTo(640, 640);
      ctx.lineTo(0, 640);
      ctx.closePath();
      ctx.fill();

      // Big Boss silhouette
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.arc(320, 235, 76, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(205, 480);
      ctx.quadraticCurveTo(320, 290, 435, 480);
      ctx.fill();

      ctx.fillStyle = '#E8EC26';
      ctx.font = '900 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE BIG BOSS', 320, 94);
      break;
    }

    case 'prestige_2012': {
      // Warm cream/pearl 2012 Prestige editorial aesthetic
      const g = ctx.createLinearGradient(0, 0, 0, 640);
      g.addColorStop(0, '#DFDBD0');
      g.addColorStop(1, '#BFB7A4');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 640, 640);

      // Olive tee silhouette + pearls arc
      ctx.fillStyle = '#3B3D32';
      ctx.beginPath();
      ctx.moveTo(130, 640);
      ctx.quadraticCurveTo(320, 350, 510, 640);
      ctx.fill();

      ctx.fillStyle = '#C99B79';
      ctx.beginPath();
      ctx.arc(320, 240, 88, 0, Math.PI * 2);
      ctx.fill();

      // Aviators
      ctx.fillStyle = '#1C1C1C';
      ctx.fillRect(256, 212, 56, 36);
      ctx.fillRect(328, 212, 56, 36);

      // Pearl necklace dots
      ctx.fillStyle = '#FAF8F2';
      for (let a = 0.25; a <= Math.PI - 0.25; a += 0.22) {
        const px = 320 + Math.cos(a) * 86;
        const py = 360 + Math.sin(a) * 74;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#0C2F70';
      ctx.font = '900 38px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PRESTIGE · 2012', 320, 82);
      break;
    }

    case 'despacito_car_2017': {
      // Vintage mint/white convertible in Old San Juan sun
      const g = ctx.createLinearGradient(0, 0, 0, 640);
      g.addColorStop(0, '#E3D5B8');
      g.addColorStop(1, '#9E8560');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 640, 640);

      // Classic coral building wall
      ctx.fillStyle = '#C96D56';
      ctx.fillRect(0, 0, 640, 360);
      // Vintage convertible body
      ctx.fillStyle = '#D9E0DC';
      ctx.fillRect(110, 340, 420, 170);
      ctx.fillStyle = '#222222';
      ctx.fillRect(150, 490, 80, 60);
      ctx.fillRect(410, 490, 80, 60);
      // White suit driver silhouette
      ctx.fillStyle = '#FAF8F5';
      ctx.fillRect(255, 220, 130, 140);
      ctx.fillStyle = '#181818';
      ctx.beginPath();
      ctx.arc(320, 178, 46, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FAF8F5';
      ctx.font = '900 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('2017 · SAN JUAN', 320, 74);
      break;
    }

    case 'legendaddy_goat_2022': {
      // Sculptural gold/silver GOAT statue on charcoal stone
      const g = ctx.createRadialGradient(320, 300, 30, 320, 320, 400);
      g.addColorStop(0, '#4F493F');
      g.addColorStop(1, '#141311');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 640, 640);

      // Architectural angular crown/horns emblem
      ctx.strokeStyle = '#E7D8B1';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(320, 290);
      ctx.bezierCurveTo(220, 130, 110, 160, 140, 280);
      ctx.moveTo(320, 290);
      ctx.bezierCurveTo(420, 130, 530, 160, 500, 280);
      ctx.stroke();

      ctx.fillStyle = '#D6C69C';
      ctx.beginPath();
      ctx.moveTo(250, 270);
      ctx.lineTo(390, 270);
      ctx.lineTo(345, 455);
      ctx.lineTo(295, 455);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ECE8DE';
      ctx.font = '900 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LEGENDADDY', 320, 550);
      break;
    }

    case 'person_of_year_2026': {
      // Clean tailored cool-silver editorial suit jacket on warm cream
      ctx.fillStyle = '#ECE8DE';
      ctx.fillRect(0, 0, 640, 640);

      ctx.fillStyle = '#8FA0AD';
      ctx.beginPath();
      ctx.moveTo(90, 640);
      ctx.lineTo(155, 290);
      ctx.lineTo(485, 290);
      ctx.lineTo(550, 640);
      ctx.closePath();
      ctx.fill();

      // Collar lapels
      ctx.fillStyle = '#6B7C8A';
      ctx.beginPath();
      ctx.moveTo(240, 290);
      ctx.lineTo(320, 520);
      ctx.lineTo(210, 440);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(400, 290);
      ctx.lineTo(320, 520);
      ctx.lineTo(430, 440);
      ctx.closePath();
      ctx.fill();

      // Head & glasses
      ctx.fillStyle = '#C99672';
      ctx.beginPath();
      ctx.arc(320, 185, 86, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.fillRect(252, 160, 62, 34);
      ctx.fillRect(326, 160, 62, 34);
      ctx.fillRect(314, 170, 12, 5);
      break;
    }
  }

  addFilmGrain(ctx, 640, 640, 0.06);
  const url = canvas.toDataURL('image/jpeg', 0.9);
  artCache.set(id, url);
  return url;
}
