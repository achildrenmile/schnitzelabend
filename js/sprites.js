(function () {
  const FONT = "'Press Start 2P', 'Courier New', monospace";

  function r(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function outlinedBox(ctx, x, y, w, h, fill, border, inner) {
    r(ctx, x, y, w, h, border);
    r(ctx, x + 3, y + 3, w - 6, h - 6, fill);
    if (inner) {
      r(ctx, x + 3, y + 3, w - 6, 2, inner);
    }
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const word of words) {
      const test = cur ? cur + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = word;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // Pixel icons for the action bar
  function drawIcon(ctx, id, cx, cy, t) {
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    switch (id) {
      case 'schnitzel':
        // Golden breaded Schnitzel + lemon slice
        r(ctx, -16, -2, 32, 10, '#eef2f5');
        r(ctx, -12, 4, 24, 5, '#cfd8dc');
        r(ctx, -11, -8, 22, 11, '#b86c1b');
        r(ctx, -9, -10, 18, 10, '#e39a32');
        r(ctx, -6, -8, 4, 3, '#f7cf70');
        r(ctx, 2, -6, 3, 2, '#f7cf70');
        r(ctx, 5, -9, 6, 6, '#ffe44d');
        r(ctx, 7, -7, 3, 3, '#fff9c4');
        break;
      case 'beer':
        // Foaming Wirtshaus beer mug
        r(ctx, -9, -9, 16, 20, '#d98f16');
        r(ctx, -7, -6, 12, 15, '#f5b82e');
        r(ctx, -5, -4, 3, 11, '#ffe066');
        r(ctx, 7, -5, 5, 11, '#e8eef2');
        r(ctx, 7, -3, 3, 7, '#222');
        r(ctx, -10, -13, 18, 6, '#fff8e7');
        r(ctx, -7, -15, 11, 3, '#ffffff');
        break;
      case 'rant':
        // Angry megaphone / exclamation
        r(ctx, -12, -4, 8, 8, '#333');
        r(ctx, -4, -9, 12, 18, '#e84855');
        r(ctx, 8, -11, 4, 22, '#ffd166');
        r(ctx, 13, -6, 3, 3, '#fff');
        r(ctx, 14, 0, 3, 3, '#fff');
        r(ctx, 13, 5, 3, 3, '#fff');
        break;
      case 'politics':
        // Finger wagging + lightning storm bubble
        r(ctx, -13, -10, 26, 16, '#fff4d9');
        r(ctx, -11, -8, 22, 12, '#3d1c2e');
        r(ctx, -6, -6, 5, 8, '#ffd166');
        r(ctx, 1, -6, 5, 8, '#ff6b6b');
        r(ctx, -4, 6, 8, 5, '#fff4d9');
        break;
      case 'briefcase':
        // Herbert's infamous TKG leather briefcase
        r(ctx, -6, -13, 12, 4, '#2b1b10');
        r(ctx, -13, -9, 26, 18, '#5c3317');
        r(ctx, -11, -7, 22, 14, '#7d4620');
        r(ctx, -11, -1, 22, 2, '#3d210f');
        r(ctx, -3, -2, 6, 5, '#f6c453');
        ctx.fillStyle = '#fff5c2';
        ctx.font = `bold 9px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('§', 0, -3 + Math.sin(t * 6) * 0.5);
        break;
      case 'mountain':
        // SOTA summit + little radio antenna
        r(ctx, -14, 6, 28, 6, '#1f5e3b');
        r(ctx, -11, 0, 22, 7, '#2d936c');
        r(ctx, -7, -6, 14, 7, '#4fb38c');
        r(ctx, -4, -10, 8, 5, '#edf6f9');
        r(ctx, 0, -16, 2, 7, '#ffe44d');
        r(ctx, -3, -15, 8, 2, '#ff6b6b');
        break;
      case 'tent':
        // Field Day tent
        r(ctx, -14, 5, 28, 6, '#2e7d32');
        r(ctx, -12, -2, 24, 8, '#f28f3b');
        r(ctx, -8, -8, 16, 7, '#f6b352');
        r(ctx, -4, -12, 8, 5, '#ffe0a3');
        r(ctx, -3, 0, 6, 8, '#3b2416');
        r(ctx, 10, -14, 2, 19, '#cfd8dc');
        r(ctx, 6, -13, 10, 2, '#ffd166');
        break;
      case 'antenna':
        // Contest Yagi + CW waves
        r(ctx, -1, -6, 2, 18, '#cfd8dc');
        r(ctx, -12, -6, 24, 2, '#f6c453');
        r(ctx, -8, -11, 2, 12, '#fff');
        r(ctx, 0, -12, 2, 14, '#fff');
        r(ctx, 8, -10, 2, 10, '#fff');
        r(ctx, -15, -14, 3, 3, '#4fd165');
        r(ctx, 12, -14, 3, 3, '#4fd165');
        break;
      case 'wrench':
        // Bastel / Soldering & coffee
        r(ctx, -12, -4, 16, 12, '#f4f1de');
        r(ctx, 4, -2, 4, 7, '#f4f1de');
        r(ctx, 4, 0, 2, 3, '#222');
        r(ctx, -10, -2, 12, 4, '#5c3317');
        r(ctx, -7, -11 + Math.sin(t * 5) * 1.5, 2, 5, '#ddd');
        r(ctx, -1, -13 + Math.cos(t * 5) * 1.5, 2, 6, '#ddd');
        break;
      case 'shield':
        // Fact-check / Konter shield
        r(ctx, -10, -11, 20, 14, '#4fd165');
        r(ctx, -7, 3, 14, 5, '#4fd165');
        r(ctx, -4, 8, 8, 4, '#4fd165');
        r(ctx, -7, -8, 14, 10, '#1e7e34');
        r(ctx, -2, -7, 4, 8, '#fff');
        r(ctx, -5, -4, 10, 3, '#fff');
        break;
    }
    ctx.restore();
  }

  // Draw OM Manfred: matching photo — shiny balding crown, silver-white side hair, clean-shaven smirk, striped polo + brown watch, COMIC HEAD-TREMBLING!
  function drawManfred(ctx, x, y, anim, t, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(s, s);

    const talking = anim.talking > 0;
    const eating = anim.eating > 0;
    const drinking = anim.drinking > 0;
    const flash = anim.flash > 0;
    const telegraph = anim.telegraph > 0;
    const bounce = Math.sin(t * 3.1) * 1.5;

    // Ground/chair shadow
    r(ctx, -38, 92, 76, 12, 'rgba(0,0,0,0.35)');

    // Body: Navy / white / pink-rose striped polo shirt!
    r(ctx, -34, 24 + bounce, 68, 70, '#223354');
    // Horizontal & vertical retro polo stripes
    r(ctx, -34, 34 + bounce, 68, 10, '#dce3ee');
    r(ctx, -34, 52 + bounce, 68, 8, '#c76d82');
    r(ctx, -34, 68 + bounce, 68, 10, '#dce3ee');
    r(ctx, -34, 82 + bounce, 68, 12, '#1b2944');
    // Subtle vertical side stripes
    r(ctx, -28, 24 + bounce, 8, 70, 'rgba(220, 227, 238, 0.28)');
    r(ctx, 20, 24 + bounce, 8, 70, 'rgba(199, 109, 130, 0.35)');
    // Polo collar + placket
    r(ctx, -14, 22 + bounce, 28, 12, '#18243d');
    r(ctx, -10, 24 + bounce, 20, 8, '#e8bfa6');
    r(ctx, -3, 30 + bounce, 6, 18, '#18243d');
    r(ctx, -1, 35 + bounce, 2, 2, '#dce3ee');
    r(ctx, -1, 42 + bounce, 2, 2, '#dce3ee');

    // Left arm (short polo sleeve + bare arm + open hand flailing excitedly when ranting)
    if (talking || telegraph) {
      const wag = Math.sin(t * 22) * 5;
      const shake = Math.round(Math.sin(t * 31) * 2);
      r(ctx, 32, 22 + bounce, 14, 18, '#223354');
      r(ctx, 33 + shake, 4 + bounce + wag, 13, 34, '#e8b396');
      // open palm with four spread fingers and a thumb sticking out
      r(ctx, 33 + shake, -4 + bounce + wag, 14, 12, '#f0bda0');
      r(ctx, 33 + shake, -12 + bounce + wag, 3, 9, '#f0bda0');
      r(ctx, 37 + shake, -14 + bounce + wag, 3, 11, '#f0bda0');
      r(ctx, 41 + shake, -13 + bounce + wag, 3, 10, '#f0bda0');
      r(ctx, 45 + shake, -10 + bounce + wag, 3, 7, '#f0bda0');
      r(ctx, 47 + shake, 0 + bounce + wag, 5, 4, '#f0bda0');
      r(ctx, 36 + shake, -3 + bounce + wag, 8, 1, '#d9a184'); // palm crease
    } else {
      r(ctx, 32, 26 + bounce, 14, 20, '#223354');
      r(ctx, 33, 46 + bounce, 12, 24, '#e8b396');
      r(ctx, 32, 68 + bounce, 14, 12, '#f0bda0');
    }

    // Right arm (short polo sleeve + bare arm + brown wristwatch strap!)
    if (drinking) {
      const lift = Math.sin(t * 14) * 3;
      r(ctx, -46, 22 + bounce, 14, 18, '#223354');
      r(ctx, -48, 4 + bounce + lift, 14, 34, '#e8b396');
      r(ctx, -48, 12 + bounce + lift, 14, 5, '#7c451e'); // brown leather watch
      r(ctx, -56, -12 + bounce + lift, 18, 22, '#f5b82e');
      r(ctx, -58, -18 + bounce + lift, 22, 8, '#fffdf5');
    } else if (eating) {
      const chew = Math.sin(t * 18) * 3;
      r(ctx, -46, 22 + bounce, 14, 18, '#223354');
      r(ctx, -48, 12 + bounce + chew, 14, 28, '#e8b396');
      r(ctx, -48, 20 + bounce + chew, 14, 5, '#7c451e'); // brown leather watch
      r(ctx, -42, 4 + bounce + chew, 18, 10, '#e39a32');
      r(ctx, -38, 2 + bounce + chew, 8, 4, '#f7cf70');
    } else {
      r(ctx, -46, 26 + bounce, 14, 20, '#223354');
      r(ctx, -46, 46 + bounce, 12, 24, '#e8b396');
      r(ctx, -46, 62 + bounce, 12, 5, '#7c451e'); // brown leather watch
      r(ctx, -46, 68 + bounce, 14, 12, '#f0bda0');
    }

    // HEAD — shakes comically whenever Manfred talks or winds up a rant!
    const shakeX = talking
      ? Math.sin(t * 52) * 5.2
      : telegraph
        ? Math.sin(t * 42) * 4.0
        : Math.sin(t * 7) * 0.6;
    const shakeRot = talking
      ? Math.sin(t * 38) * 0.085
      : telegraph
        ? Math.sin(t * 30) * 0.06
        : 0;

    ctx.save();
    ctx.translate(shakeX, bounce);
    ctx.rotate(shakeRot);

    // Motion lines while head is trembling!
    if (talking || telegraph) {
      ctx.fillStyle = 'rgba(255, 240, 200, 0.75)';
      r(ctx, -44, -28, 8, 2);
      r(ctx, -46, -18, 6, 2);
      r(ctx, 36, -28, 8, 2);
      r(ctx, 40, -18, 6, 2);
    }

    // Ears
    r(ctx, -32, -16, 6, 16, '#e2a687');
    r(ctx, 26, -16, 6, 16, '#e2a687');
    // Rounded face + high balding crown
    r(ctx, -26, -50, 52, 72, flash ? '#ff9999' : '#f0bda0');
    r(ctx, -20, -56, 40, 10, flash ? '#ff9999' : '#f0bda0');
    // Forehead highlight (shiny crown from the photo!)
    r(ctx, -12, -50, 22, 10, '#ffe3d1');
    r(ctx, -6, -53, 12, 5, '#fff1e8');

    // Silver-white hair on the sides (receding hairline framing the crown)
    r(ctx, -32, -40, 9, 28, '#e2e6eb');
    r(ctx, 23, -40, 9, 28, '#e2e6eb');
    r(ctx, -29, -46, 8, 12, '#eef1f5');
    r(ctx, 21, -46, 8, 12, '#eef1f5');
    r(ctx, -34, -30, 5, 14, '#cdd4dc');
    r(ctx, 29, -30, 5, 14, '#cdd4dc');

    // Subtle light-grey eyebrows
    r(ctx, -21, -24, 15, 4, '#a6adb5');
    r(ctx, 6, -24, 15, 4, '#a6adb5');
    // Deep-set eyes (warm & sharp!)
    r(ctx, -19, -18, 12, 7, '#cfa088');
    r(ctx, 7, -18, 12, 7, '#cfa088');
    r(ctx, -16, -16, 6, 5, '#fff');
    r(ctx, 10, -16, 6, 5, '#fff');
    r(ctx, -14, -15, 3, 4, '#1b1d21');
    r(ctx, 11, -15, 3, 4, '#1b1d21');
    // Rounded prominent nose + smile crease lines
    r(ctx, -5, -13, 10, 15, '#e2a384');
    r(ctx, -7, -3, 14, 5, '#d99374');
    r(ctx, -14, -2, 4, 8, '#d48d6f');
    r(ctx, 10, -2, 4, 8, '#d48d6f');
    // Rosy cheeks
    r(ctx, -23, -4, 10, 7, '#df8479');
    r(ctx, 13, -4, 10, 7, '#df8479');

    // Clean-shaven mouth (smirk when idle, flapping when talking!)
    if (talking) {
      const open = Math.abs(Math.sin(t * 28)) * 9 + 3;
      r(ctx, -11, 8, 22, open, '#4f1818');
      r(ctx, -8, 9, 16, 2, '#f5f0e6');
    } else if (eating) {
      const open = Math.abs(Math.sin(t * 16)) * 5 + 2;
      r(ctx, -9, 8, 18, open, '#7a2c24');
    } else {
      // Knowing Stammtisch smirk
      r(ctx, -10, 10, 20, 3, '#7a332a');
      r(ctx, -13, 8, 4, 3, '#7a332a');
      r(ctx, 9, 8, 4, 3, '#7a332a');
    }

    ctx.restore();

    // Telegraph warning sign
    if (telegraph) {
      const pulse = Math.sin(t * 18) > 0;
      r(ctx, -16, -84, 32, 24, pulse ? '#ff4d4d' : '#ffd166');
      ctx.fillStyle = '#1b0d0d';
      ctx.font = `bold 14px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, -66);
    }

    ctx.restore();
  }

  // Draw OM Herbert: matching photo — blue-white-olive plaid shirt, short grey-brown hair, blue eyes, thin glasses, ALWAYS carrying his leather briefcase!
  function drawHerbert(ctx, x, y, anim, t, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(s, s);

    const talking = anim.talking > 0;
    const telegraph = anim.telegraph > 0;
    const slam = anim.slam > 0;
    const flash = anim.flash > 0;
    const bounce = Math.sin(t * 2.5 + 1.2) * 1.2;

    // Shadow
    r(ctx, -36, 92, 72, 12, 'rgba(0,0,0,0.35)');

    // Body: Blue-white-olive checkered/plaid button-up shirt!
    r(ctx, -32, 26 + bounce, 64, 68, '#eef2f7');
    // Plaid vertical & horizontal stripes
    for (let px = -30; px <= 22; px += 10) {
      r(ctx, px, 26 + bounce, 4, 68, '#2f456e');
      r(ctx, px + 4, 26 + bounce, 2, 68, '#68825e');
    }
    for (let py = 30; py <= 86; py += 12) {
      r(ctx, -32, py + bounce, 64, 4, 'rgba(47, 69, 110, 0.72)');
      r(ctx, -32, py + 4 + bounce, 64, 2, 'rgba(104, 130, 94, 0.65)');
    }
    // Open shirt collar + white buttons
    r(ctx, -14, 24 + bounce, 28, 12, '#dce4ef');
    r(ctx, -7, 25 + bounce, 14, 11, '#f3cbb0');
    r(ctx, -2, 37 + bounce, 4, 55, '#eef2f7');
    r(ctx, -1, 40 + bounce, 3, 3, '#ffffff');
    r(ctx, -1, 54 + bounce, 3, 3, '#ffffff');
    r(ctx, -1, 68 + bounce, 3, 3, '#ffffff');

    // Briefcase placement (arms in matching plaid shirt sleeves!)
    if (telegraph) {
      const bob = Math.sin(t * 20) * 4;
      r(ctx, -44, -16 + bob, 14, 52, '#2f456e');
      r(ctx, -42, -14 + bob, 10, 48, '#dbe3ee');
      r(ctx, 30, -16 + bob, 14, 52, '#2f456e');
      r(ctx, 32, -14 + bob, 10, 48, '#dbe3ee');
      r(ctx, -24, -76 + bob, 48, 34, '#4a260f');
      r(ctx, -20, -72 + bob, 40, 26, '#7d4620');
      r(ctx, -8, -84 + bob, 16, 8, '#2e1608');
      r(ctx, -5, -60 + bob, 10, 8, '#f6c453');
      ctx.fillStyle = '#ffeb66';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('§', 0, -54 + bob);
    } else if (slam) {
      r(ctx, -44, 34, 14, 42, '#3a5078');
      r(ctx, 30, 34, 14, 42, '#3a5078');
      r(ctx, -38, 72, 76, 30, '#4a260f');
      r(ctx, -34, 76, 68, 22, '#7d4620');
      r(ctx, -6, 82, 12, 8, '#f6c453');
      ctx.fillStyle = '#fff3b0';
      ctx.font = `bold 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('TKG §', 0, 92);
      const rad = (1 - Math.min(1, anim.slam)) * 45 + 15;
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)';
      ctx.lineWidth = 3;
      ctx.strokeRect(-38 - rad * 0.5, 68 - rad * 0.15, 76 + rad, 34 + rad * 0.25);
    } else {
      // Always holding his leather briefcase at his side!
      r(ctx, -44, 32 + bounce, 13, 38, '#2f456e');
      r(ctx, -42, 34 + bounce, 9, 34, '#dce3ee');
      r(ctx, -42, 68 + bounce, 11, 10, '#f3cbb0');
      r(ctx, 31, 32 + bounce, 13, 38, '#2f456e');
      r(ctx, 33, 34 + bounce, 9, 34, '#dce3ee');
      r(ctx, 22, 60 + bounce, 36, 26, '#4a260f');
      r(ctx, 25, 63 + bounce, 30, 20, '#7d4620');
      r(ctx, 34, 54 + bounce, 12, 6, '#2e1608');
      r(ctx, 37, 70 + bounce, 6, 5, '#f6c453');
      ctx.fillStyle = '#ffe58f';
      ctx.font = `bold 8px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('§', 40, 79 + bounce);
    }

    // Head (rounded, high receding forehead with short grey-brown hair & light grey sides)
    const nod = talking ? Math.sin(t * 18) * 1.8 : 0;
    ctx.save();
    ctx.translate(0, bounce + nod);
    // Ears
    r(ctx, -31, -14, 6, 15, '#e6b89c');
    r(ctx, 25, -14, 6, 15, '#e6b89c');
    // Rounded face
    r(ctx, -26, -46, 52, 70, flash ? '#ff9999' : '#f3cbb0');
    r(ctx, -20, -52, 40, 10, flash ? '#ff9999' : '#f3cbb0');
    // Short cropped grey-brown top hair + light-grey side hair
    r(ctx, -22, -53, 44, 6, '#938a80');
    r(ctx, -14, -56, 28, 4, '#a69d92');
    r(ctx, -28, -42, 6, 26, '#c7ccd1');
    r(ctx, 22, -42, 6, 26, '#c7ccd1');
    // High forehead highlight
    r(ctx, -12, -44, 24, 8, '#fae0ce');

    // Thin wire-rim glasses + clear blue eyes!
    const glintOn = telegraph || Math.sin(t * 3.5) > 0.84;
    r(ctx, -23, -23, 20, 13, '#586069');
    r(ctx, 3, -23, 20, 13, '#586069');
    r(ctx, -3, -18, 6, 2, '#586069');
    r(ctx, -21, -21, 16, 9, glintOn ? '#ffffff' : '#f8fbff');
    r(ctx, 5, -21, 16, 9, glintOn ? '#ffffff' : '#f8fbff');
    if (!glintOn) {
      // Clear blue eyes from the photo!
      r(ctx, -16, -19, 6, 6, '#3b6ea5');
      r(ctx, 10, -19, 6, 6, '#3b6ea5');
      r(ctx, -14, -17, 2, 2, '#141a24');
      r(ctx, 12, -17, 2, 2, '#141a24');
    } else {
      r(ctx, -19, -21, 4, 9, '#ffffff');
      r(ctx, 7, -21, 4, 9, '#ffffff');
    }

    // Sparse light-grey eyebrows
    r(ctx, -20, -28, 14, 3, '#8c837a');
    r(ctx, 6, -28, 14, 3, '#8c837a');
    // Rounded nose
    r(ctx, -4, -11, 8, 12, '#e3b295');
    r(ctx, -6, -3, 12, 4, '#d99e80');
    // Mouth
    if (talking || telegraph) {
      const open = Math.abs(Math.sin(t * 24)) * 8 + 2;
      r(ctx, -8, 7, 16, open, '#4a171f');
    } else {
      r(ctx, -9, 9, 18, 3, '#8a524c');
    }
    ctx.restore();

    if (telegraph) {
      const pulse = Math.sin(t * 22) > 0;
      outlinedBox(ctx, -46, -116, 92, 24, pulse ? '#c92a2a' : '#ff6b6b', '#fff');
      ctx.fillStyle = '#fff';
      ctx.font = `9px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('TKG! §!', 0, -100);
    }

    ctx.restore();
  }

  // Draw a Young Funkamateur (3 variants: SOTA, Field Day, Contest)
  function drawYoungOp(ctx, x, y, variant, anim, t, scale) {
    const s = scale || 1;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(s, s);

    const talking = anim.talking > 0;
    const pitching = anim.pitchProgress > 0;
    const stunned = anim.stunned > 0;
    const flash = anim.flash > 0;
    const lowMotiv = anim.motivationRatio < 0.35;

    const hop = pitching ? -Math.abs(Math.sin(t * 9)) * 7 : Math.sin(t * 3.8 + x * 0.05) * 1.6;
    const slump = (lowMotiv || stunned) ? 6 : 0;

    // Shadow
    r(ctx, -28, 86, 56, 10, 'rgba(0,0,0,0.32)');

    // SOTA backpack behind torso
    r(ctx, 14, 24 + hop + slump, 18, 42, variant.role === 'SOTA' ? '#2d6a4f' : '#4a5568');
    r(ctx, 22, -10 + hop + slump, 2, 36, '#cbd5e0'); // whip antenna sticking out!
    // Animated TX wave rings when pitching!
    if (pitching && !stunned) {
      const wave = (t * 2.5) % 1;
      ctx.strokeStyle = `rgba(79, 209, 101, ${1 - wave})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(23, -10 + hop, 6 + wave * 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body / hoodie
    r(ctx, -24, 24 + hop + slump, 48, 56, variant.shirtColor);
    // Hoodie strings + callsign patch
    r(ctx, -8, 26 + hop + slump, 3, 14, '#fff');
    r(ctx, 5, 26 + hop + slump, 3, 14, '#fff');
    r(ctx, -12, 46 + hop + slump, 24, 10, '#f6c453');
    // Jeans / legs
    r(ctx, -20, 76, 16, 14, '#1e3a5f');
    r(ctx, 4, 76, 16, 14, '#1e3a5f');

    // Left arm holding handheld HT radio!
    const armY = pitching ? 12 + hop : 34 + hop + slump;
    r(ctx, -38, armY, 15, 28, variant.shirtColor);
    r(ctx, -40, armY - 12, 12, 20, '#222'); // Handheld transceiver
    r(ctx, -35, armY - 24, 2, 14, '#111'); // rubber ducky antenna
    r(ctx, -32, armY - 10, 3, 3, Math.sin(t * 10) > 0 ? '#4fd165' : '#ff4d4d'); // TX LED

    // Right arm
    r(ctx, 23, 34 + hop + slump, 12, 28, variant.shirtColor);

    // Head
    ctx.save();
    ctx.translate(stunned ? Math.sin(t * 28) * 3 : 0, hop + slump);
    r(ctx, -22, -28, 44, 52, flash ? '#ff9999' : '#f7d2b8');
    // Hair
    r(ctx, -24, -32, 48, 16, variant.hairColor);
    r(ctx, -24, -22, 7, 18, variant.hairColor);
    r(ctx, 17, -22, 7, 18, variant.hairColor);

    // Role accessory: Cap for Field Day / Headset for Contest / Beanie for SOTA
    if (variant.role === 'FIELD') {
      r(ctx, -24, -36, 48, 12, variant.capColor);
      r(ctx, -30, -28, 22, 5, variant.capColor);
    } else if (variant.role === 'CONTEST') {
      r(ctx, -26, -34, 52, 6, '#333');
      r(ctx, -28, -16, 8, 16, '#e84855');
      r(ctx, 20, -16, 8, 16, '#e84855');
      r(ctx, -26, -2, 16, 3, '#222'); // headset boom mic
    } else {
      r(ctx, -24, -38, 48, 14, variant.capColor);
      r(ctx, -24, -28, 48, 5, '#1e6e50');
    }

    // Eyes
    if (stunned) {
      ctx.fillStyle = '#222';
      ctx.font = `bold 9px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('x', -10, -4);
      ctx.fillText('x', 10, -4);
    } else {
      r(ctx, -14, -12, 6, 7, '#222');
      r(ctx, 8, -12, 6, 7, '#222');
      r(ctx, -12, -11, 2, 2, '#fff');
      r(ctx, 10, -11, 2, 2, '#fff');
    }

    // Sweat drop if low motivation or stunned
    if (lowMotiv || stunned) {
      r(ctx, 18, -16 + (t * 20) % 10, 4, 7, '#64dfdf');
    }

    // Mouth
    if (talking) {
      const open = Math.abs(Math.sin(t * 26)) * 7 + 2;
      r(ctx, -7, 6, 14, open, '#5e1919');
    } else if (lowMotiv || stunned) {
      r(ctx, -7, 10, 14, 3, '#7a332a');
    } else {
      r(ctx, -8, 8, 16, 3, '#7a332a');
      r(ctx, -10, 6, 3, 3, '#7a332a');
      r(ctx, 7, 6, 3, 3, '#7a332a');
    }

    ctx.restore();

    // Pitch charge bar above head (in Old Ham mode!)
    if (pitching && !stunned) {
      const bw = 72;
      const pct = Math.min(1, anim.pitchProgress);
      outlinedBox(ctx, -bw / 2, -62, bw, 14, '#1b1d21', '#ffe066');
      r(ctx, -bw / 2 + 3, -59, (bw - 6) * pct, 8, pct > 0.72 ? '#ff6b6b' : '#4fd165');
      ctx.fillStyle = '#fff8e7';
      ctx.font = `7px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(anim.pitchLabel || 'IDEE!', 0, -68);
    }

    // Dizzy stars when stunned by Herbert's TKG briefcase
    if (stunned) {
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + i * 2.09;
        r(ctx, Math.cos(a) * 24 - 3, -44 + Math.sin(a) * 6, 6, 6, '#ffe44d');
      }
    }

    ctx.restore();
  }

  // TITLE & MODE SELECTION SCREEN
  function drawTitleScreen(ctx, w, h, t, hoveredCard, rects) {
    // Rich nostalgic Wirtshaus twilight gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#191326');
    grad.addColorStop(0.55, '#2b1c1c');
    grad.addColorStop(1, '#1a120b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle starry background dots + radio waves
    for (let i = 0; i < 36; i++) {
      const sx = (i * 197 + 41) % w;
      const sy = (i * 73 + 29) % 180;
      const blink = Math.sin(t * 2.2 + i) > 0.2 ? 1 : 0.4;
      ctx.fillStyle = `rgba(255, 244, 210, ${0.35 * blink})`;
      r(ctx, sx, sy, 3, 3);
    }

    // Radiating CW rings behind logo
    ctx.strokeStyle = 'rgba(246, 196, 83, 0.14)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const rad = ((t * 55 + i * 65) % 260) + 40;
      ctx.beginPath();
      ctx.arc(w / 2, 92, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Main title banner
    outlinedBox(ctx, 110, 22, 740, 108, '#261710', '#f6c453', '#ffe599');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7de894';
    ctx.font = `12px ${FONT}`;
    ctx.fillText('SEIT 1983  •  AMATEURFUNK-SATIRE', w / 2, 48);

    ctx.fillStyle = '#4f2406';
    ctx.font = `30px ${FONT}`;
    ctx.fillText('SCHNITZELVEREIN', w / 2 + 4, 88 + 4);
    ctx.fillStyle = '#f6c453';
    ctx.fillText('SCHNITZELVEREIN', w / 2, 88);

    ctx.fillStyle = '#fff4d9';
    ctx.font = `11px ${FONT}`;
    ctx.fillText('—  DER CLUBABEND IM GASTHAUS  —', w / 2, 114);

    // Instruction label
    ctx.fillStyle = '#ffd166';
    ctx.font = `12px ${FONT}`;
    ctx.fillText('WÄHLE DEINE SEITE:', w / 2, 162);

    // Card 1: Old Ham (Erfahrene Funkamateure)
    const c1 = rects.oldCard;
    const h1 = hoveredCard === 'old';
    outlinedBox(ctx, c1.x, c1.y, c1.w, c1.h, h1 ? '#4a2b1c' : '#2f1c14', h1 ? '#ffe066' : '#a87644', h1 ? '#fff' : '#d4a36a');
    drawManfred(ctx, c1.x + 115, c1.y + 115, { talking: h1 ? 1 : 0, eating: 0, drinking: 0, flash: 0, telegraph: 0 }, t, 0.85);
    drawHerbert(ctx, c1.x + 255, c1.y + 115, { talking: 0, telegraph: h1 ? 1 : 0, slam: 0, flash: 0 }, t, 0.85);
    ctx.fillStyle = '#f6c453';
    ctx.font = `12px ${FONT}`;
    ctx.fillText('ERFAHRENE', c1.x + c1.w / 2, c1.y + 220);
    ctx.fillText('FUNKAMATEURE', c1.x + c1.w / 2, c1.y + 240);
    ctx.fillStyle = '#e8d8bf';
    ctx.font = `8.5px ${FONT}`;
    ctx.fillText('Schnitzel, Bier, Grant &', c1.x + c1.w / 2, c1.y + 259);
    ctx.fillText('Herberts TKG-Aktenkoffer.', c1.x + c1.w / 2, c1.y + 272);
    ctx.fillText('Nie ganz allein!', c1.x + c1.w / 2, c1.y + 285);
    outlinedBox(ctx, c1.x + 56, c1.y + 294, c1.w - 112, 30, h1 ? '#c84b31' : '#8a3322', '#ffe066');
    ctx.fillStyle = '#fff';
    ctx.font = `10px ${FONT}`;
    ctx.fillText('[1] SO SPIELEN', c1.x + c1.w / 2, c1.y + 314);

    // Card 2: Young Ham (Junger Funkamateur — nur einer!)
    const c2 = rects.youngCard;
    const h2 = hoveredCard === 'young';
    outlinedBox(ctx, c2.x, c2.y, c2.w, c2.h, h2 ? '#1f4230' : '#182b22', h2 ? '#7de894' : '#4a8a63', h2 ? '#d8ffe0' : '#6cb588');
    drawYoungOp(ctx, c2.x + c2.w / 2, c2.y + 120, window.GAME_CONTENT.YOUNG_VARIANTS[0], { talking: h2 ? 1 : 0, pitchProgress: h2 ? 0.55 : 0, pitchLabel: 'SOTA!', motivationRatio: 1 }, t, 0.96);
    ctx.fillStyle = '#7de894';
    ctx.font = `12px ${FONT}`;
    ctx.fillText('JUNGER', c2.x + c2.w / 2, c2.y + 220);
    ctx.fillText('FUNKAMATEUR', c2.x + c2.w / 2, c2.y + 240);
    ctx.fillStyle = '#d9f2e1';
    ctx.font = `8.5px ${FONT}`;
    ctx.fillText('SOTA, Field Day & Contest', c2.x + c2.w / 2, c2.y + 266);
    ctx.fillText('gegen den Stammtisch!', c2.x + c2.w / 2, c2.y + 281);
    outlinedBox(ctx, c2.x + 56, c2.y + 294, c2.w - 112, 30, h2 ? '#28a745' : '#1f6e33', '#d8ffe0');
    ctx.fillStyle = '#fff';
    ctx.font = `10px ${FONT}`;
    ctx.fillText('[2] SO SPIELEN', c2.x + c2.w / 2, c2.y + 314);
  }

  // GASTHAUS EXTERIOR INTRO (shown at the start of EVERY Clubabend!)
  function drawGasthausExterior(ctx, w, h, levelCfg, mode, t, walkProgress) {
    // Night sky
    const sky = ctx.createLinearGradient(0, 0, 0, 390);
    sky.addColorStop(0, '#0c1026');
    sky.addColorStop(0.65, '#192240');
    sky.addColorStop(1, '#262b47');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 390);

    // Stars
    for (let i = 0; i < 42; i++) {
      const sx = (i * 173 + 23) % w;
      const sy = (i * 61 + 17) % 210;
      ctx.fillStyle = Math.sin(t * 2 + i * 1.7) > 0 ? '#fffbe6' : '#8ea0c9';
      r(ctx, sx, sy, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 4 : 2);
    }

    // Moon
    r(ctx, 810, 44, 52, 52, '#fff1b5');
    r(ctx, 822, 52, 10, 10, '#e6d48a');
    r(ctx, 838, 72, 12, 12, '#e6d48a');

    // Distant Alpine silhouette
    ctx.fillStyle = '#181e36';
    ctx.beginPath();
    ctx.moveTo(0, 390);
    ctx.lineTo(0, 300);
    ctx.lineTo(130, 210);
    ctx.lineTo(250, 285);
    ctx.lineTo(420, 190);
    ctx.lineTo(590, 280);
    ctx.lineTo(750, 195);
    ctx.lineTo(960, 290);
    ctx.lineTo(960, 390);
    ctx.closePath();
    ctx.fill();

    // Ground & cobblestone path
    r(ctx, 0, 388, w, h - 388, '#263829');
    r(ctx, 0, 388, w, 10, '#364d38');
    // Cobblestone path leading to Gasthaus door
    r(ctx, 410, 388, 140, h - 388, '#665b52');
    for (let py = 398; py < h; py += 22) {
      for (let px = 420; px < 538; px += 28) {
        r(ctx, px + ((py % 44) === 0 ? 6 : 0), py, 20, 14, '#7d7066');
      }
    }

    // Gasthaus Building
    const gx = 240, gy = 175, gw = 480, gh = 220;
    // Roof Yagi Antenna emitting animated radio waves!
    r(ctx, 646, 56, 6, 94, '#b8c4cc');
    r(ctx, 608, 74, 82, 5, '#f6c453');
    r(ctx, 616, 60, 4, 34, '#e6eef2');
    r(ctx, 648, 56, 4, 42, '#e6eef2');
    r(ctx, 680, 62, 4, 30, '#e6eef2');
    // Red aircraft warning beacon
    r(ctx, 645, 48, 8, 8, Math.sin(t * 5) > 0 ? '#ff3b3b' : '#6e1919');
    // Animated radio waves
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.9 + i * 0.33) % 1;
      ctx.strokeStyle = `rgba(125, 232, 148, ${(1 - p) * 0.7})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(649, 74, 24 + p * 85, -Math.PI * 0.85, Math.PI * 0.15);
      ctx.stroke();
    }

    // Gable Roof
    ctx.fillStyle = '#6e2c1c';
    ctx.beginPath();
    ctx.moveTo(gx - 36, gy + 12);
    ctx.lineTo(gx + gw / 2, gy - 72);
    ctx.lineTo(gx + gw + 36, gy + 12);
    ctx.closePath();
    ctx.fill();
    r(ctx, gx - 36, gy + 4, gw + 72, 12, '#471a10');

    // Cream plaster walls with wooden half-timber beams
    r(ctx, gx, gy + 12, gw, gh - 7, '#f0e2c4');
    r(ctx, gx, gy + 12, 14, gh - 7, '#5c3a21');
    r(ctx, gx + gw - 14, gy + 12, 14, gh - 7, '#5c3a21');
    r(ctx, gx, gy + 112, gw, 12, '#5c3a21');
    r(ctx, gx + 150, gy + 12, 10, 100, '#5c3a21');
    r(ctx, gx + 320, gy + 12, 10, 100, '#5c3a21');

    // Warm glowing tavern windows
    const winPositions = [
      [gx + 40, gy + 36], [gx + 195, gy + 36], [gx + 360, gy + 36],
      [gx + 40, gy + 146], [gx + 360, gy + 146]
    ];
    const flicker = Math.sin(t * 7) * 0.04 + 0.96;
    for (const [wx, wy] of winPositions) {
      r(ctx, wx - 4, wy - 4, 88, 60, '#4a2b16');
      r(ctx, wx, wy, 80, 52, `rgba(255, 206, 86, ${flicker})`);
      r(ctx, wx + 38, wy, 4, 52, '#4a2b16');
      r(ctx, wx, wy + 24, 80, 4, '#4a2b16');
    }

    // Wooden tavern sign "GASTHAUS ZUM GOLDENEN SCHNITZEL"
    outlinedBox(ctx, gx + 60, gy + 94, 360, 36, '#3b2414', '#f6c453');
    ctx.fillStyle = '#ffe599';
    ctx.font = `10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('GASTHAUS ZUM GOLDENEN SCHNITZEL', gx + 240, gy + 117);

    // Club plaque
    outlinedBox(ctx, gx + 286, gy + 148, 64, 36, '#1f6135', '#f6c453');
    ctx.fillStyle = '#fff4d9';
    ctx.font = `7px ${FONT}`;
    ctx.fillText('SEIT', gx + 318, gy + 163);
    ctx.fillText('1983', gx + 318, gy + 176);

    // Double Wooden Door (opens when walking inside!)
    const dx = gx + 194, dy = gy + 140, dw = 92, dh = 85;
    r(ctx, dx - 6, dy - 6, dw + 12, dh + 6, '#3b2110');
    if (walkProgress > 0.15) {
      r(ctx, dx, dy, dw, dh, '#ffbe4f'); // warm light pouring out!
      const openW = Math.max(4, (1 - Math.min(1, walkProgress * 1.4)) * (dw / 2));
      r(ctx, dx, dy, openW, dh, '#6b3e1e');
      r(ctx, dx + dw - openW, dy, openW, dh, '#6b3e1e');
    } else {
      r(ctx, dx, dy, dw, dh, '#6b3e1e');
      r(ctx, dx + dw / 2 - 2, dy, 4, dh, '#3b2110');
      r(ctx, dx + 34, dy + 44, 6, 8, '#f6c453');
      r(ctx, dx + 52, dy + 44, 6, 8, '#f6c453');
    }

    // Player standing in front of the Gasthaus (walks in on confirm!)
    const startY = 442;
    const endY = 360;
    const py = startY + (endY - startY) * walkProgress;
    const pScale = 0.85 - walkProgress * 0.28;
    const walkBob = walkProgress > 0 ? Math.abs(Math.sin(t * 22)) * 8 : 0;

    if (mode === 'old') {
      drawManfred(ctx, 435 + walkProgress * 22, py - walkBob, { talking: 0, eating: 0, drinking: 0, flash: 0, telegraph: 0 }, t, pScale * 0.9);
      drawHerbert(ctx, 525 - walkProgress * 22, py - walkBob, { talking: 0, telegraph: 0, slam: 0, flash: 0 }, t, pScale * 0.9);
    } else {
      drawYoungOp(ctx, 480, py - walkBob, window.GAME_CONTENT.YOUNG_VARIANTS[0], { talking: 0, pitchProgress: 0, motivationRatio: 1 }, t, pScale * 0.95);
    }

    // Top level announcement banner!
    outlinedBox(ctx, 170, 26, 620, 96, 'rgba(28, 17, 11, 0.93)', '#f6c453', '#fff0b3');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6c453';
    ctx.font = `24px ${FONT}`;
    ctx.fillText(levelCfg.title, w / 2, 68);
    ctx.fillStyle = '#fff4d9';
    ctx.font = `11px ${FONT}`;
    ctx.fillText(levelCfg.subtitle, w / 2, 92);
    const stars = '★'.repeat(Math.min(8, levelCfg.difficultyStars)) + '☆'.repeat(Math.max(0, 5 - levelCfg.difficultyStars));
    ctx.fillStyle = '#ffd166';
    ctx.font = `11px ${FONT}`;
    ctx.fillText(`SCHWIERIGKEIT: ${stars}`, w / 2, 112);

    // Bottom prompt
    if (walkProgress <= 0 && Math.sin(t * 6) > -0.35) {
      outlinedBox(ctx, 250, 486, 460, 38, 'rgba(24, 15, 9, 0.92)', '#7de894');
      ctx.fillStyle = '#7de894';
      ctx.font = `11px ${FONT}`;
      ctx.fillText('[LEERTASTE / KLICK: EINTRETEN]', w / 2, 511);
    }
  }

  // COZY WIRTSHAUS INTERIOR (Battle arena)
  function drawWirtshausInterior(ctx, w, h, t) {
    // Upper plaster wall
    r(ctx, 0, 0, w, 290, '#c8a97e');
    r(ctx, 0, 0, w, 12, '#3b2414');
    // Subtle vertical wallpaper stripes
    ctx.fillStyle = 'rgba(130, 90, 45, 0.08)';
    for (let x = 0; x < w; x += 48) {
      r(ctx, x, 12, 22, 278);
    }

    // Wooden wainscoting
    r(ctx, 0, 225, w, 165, '#6b4226');
    r(ctx, 0, 220, w, 10, '#3e2412');
    for (let x = 16; x < w; x += 64) {
      outlinedBox(ctx, x, 240, 50, 120, '#5a361e', '#402513');
    }

    // Warm Wirtshaus window (left) showing evening sky
    outlinedBox(ctx, 38, 92, 110, 92, '#1d2948', '#3e2412');
    r(ctx, 91, 95, 4, 86, '#3e2412');
    r(ctx, 41, 136, 104, 4, '#3e2412');
    r(ctx, 52, 106, 4, 4, '#fff4b3');
    r(ctx, 114, 116, 3, 3, '#fff4b3');

    // Green & gold club pennant (center wall)
    ctx.fillStyle = '#1f6135';
    ctx.beginPath();
    ctx.moveTo(370, 82);
    ctx.lineTo(590, 82);
    ctx.lineTo(570, 146);
    ctx.lineTo(480, 166);
    ctx.lineTo(390, 146);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#f6c453';
    ctx.font = `11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('SEIT 1983', 480, 112);
    ctx.fillStyle = '#fff4d9';
    ctx.font = `8.5px ${FONT}`;
    ctx.fillText('SCHNITZELVEREIN', 480, 132);

    // Corkboard with QSL cards (right)
    outlinedBox(ctx, 790, 90, 132, 92, '#a37142', '#4a2b16');
    r(ctx, 804, 104, 34, 22, '#f4f1de');
    r(ctx, 848, 112, 34, 22, '#dbeafe');
    r(ctx, 816, 138, 36, 24, '#fef3c7');
    r(ctx, 872, 142, 36, 22, '#dcfce7');
    r(ctx, 818, 106, 4, 4, '#e84855');
    r(ctx, 862, 114, 4, 4, '#3a86ff');

    // Dust-covered club transceiver shelf
    r(ctx, 640, 152, 110, 10, '#4a2b16');
    r(ctx, 654, 122, 76, 30, '#2c313a');
    r(ctx, 662, 129, 32, 14, '#1b4332');
    r(ctx, 664, 131, 14, 4, Math.sin(t * 4) > 0 ? '#7de894' : '#3a7d50');
    r(ctx, 706, 130, 14, 14, '#6b7280');

    // Cozy overhead lamp glow
    const lamp = ctx.createRadialGradient(480, 120, 20, 480, 240, 420);
    lamp.addColorStop(0, 'rgba(255, 222, 135, 0.22)');
    lamp.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, w, 400);

    // Long wooden Stammtisch table with red-white checkered runner
    r(ctx, 0, 355, w, 185, '#3b2414');
    r(ctx, 0, 344, w, 24, '#7d4b27');
    r(ctx, 0, 344, w, 6, '#a86b3a');
    // Checkered table runner
    for (let x = 220; x < 740; x += 26) {
      r(ctx, x, 348, 13, 12, '#c83e3b');
      r(ctx, x + 13, 348, 13, 12, '#fff5e4');
      r(ctx, x, 360, 13, 12, '#fff5e4');
      r(ctx, x + 13, 360, 13, 12, '#c83e3b');
    }

    // Props on the Stammtisch: Steaming Schnitzel plates & foaming Beer mugs!
    drawTableSchnitzel(ctx, 135, 342, t);
    drawTableBeer(ctx, 255, 342);
    drawTableBeer(ctx, 325, 342);
    drawTableSchnitzel(ctx, 640, 342, t + 1.1);
  }

  function drawTableSchnitzel(ctx, x, y, t) {
    r(ctx, x - 34, y, 68, 12, '#f2f4f7');
    r(ctx, x - 26, y + 6, 52, 6, '#cfd8dc');
    r(ctx, x - 24, y - 9, 48, 13, '#b86c1b');
    r(ctx, x - 20, y - 12, 40, 11, '#e39a32');
    r(ctx, x - 12, y - 10, 8, 4, '#f7cf70');
    r(ctx, x + 10, y - 11, 10, 7, '#ffe44d'); // lemon slice
    // Little pixel steam wisps
    for (let i = 0; i < 2; i++) {
      const sy = y - 18 - ((t * 16 + i * 10) % 18);
      r(ctx, x - 8 + i * 16, sy, 3, 6, 'rgba(255,255,255,0.45)');
    }
  }

  function drawTableBeer(ctx, x, y) {
    r(ctx, x - 10, y - 22, 20, 26, '#d98f16');
    r(ctx, x - 7, y - 18, 14, 19, '#f5b82e');
    r(ctx, x + 10, y - 16, 6, 13, '#e8eef2');
    r(ctx, x + 10, y - 13, 3, 7, '#6b4226');
    r(ctx, x - 12, y - 28, 24, 8, '#fffdf5');
  }

  // Speech bubble above speaker with typewriter text
  function drawSpeechBubble(ctx, bubble) {
    if (!bubble || !bubble.text) return;
    ctx.save();
    ctx.font = `9px ${FONT}`;
    const maxW = 310;
    const shown = bubble.text.slice(0, Math.floor(bubble.charsShown));
    const fullLines = wrapText(ctx, bubble.text, maxW);
    const boxW = Math.min(maxW + 24, Math.max(170, Math.max(...fullLines.map(l => ctx.measureText(l).width)) + 26));
    const boxH = fullLines.length * 14 + 28;

    let bx = bubble.x - boxW / 2;
    let by = bubble.y - boxH - 12;
    if (bx < 12) bx = 12;
    if (bx + boxW > 948) bx = 948 - boxW;
    if (by < 76) by = 76;

    const border = bubble.speaker === 'herbert'
      ? '#ffd166'
      : bubble.speaker === 'manfred'
        ? '#ff8787'
        : '#7de894';
    const bg = bubble.speaker === 'herbert'
      ? '#241b36'
      : bubble.speaker === 'manfred'
        ? '#2e1919'
        : '#152b22';

    outlinedBox(ctx, bx, by, boxW, boxH, bg, border);

    // Pointer tail
    const tailX = Math.max(bx + 18, Math.min(bx + boxW - 18, bubble.x));
    r(ctx, tailX - 5, by + boxH - 3, 10, 8, bg);
    r(ctx, tailX - 5, by + boxH + 3, 10, 3, border);

    // Speaker tag
    ctx.fillStyle = border;
    ctx.font = `8px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(bubble.speakerName || '', bx + 11, by + 15);

    // Typewriter text
    ctx.fillStyle = '#fff8eb';
    ctx.font = `9px ${FONT}`;
    const shownLines = wrapText(ctx, shown, maxW);
    for (let i = 0; i < shownLines.length; i++) {
      ctx.fillText(shownLines[i], bx + 11, by + 31 + i * 14);
    }
    ctx.restore();
  }

  // Top HUD bars
  function drawHud(ctx, state) {
    outlinedBox(ctx, 8, 6, 944, 62, 'rgba(22, 14, 9, 0.94)', '#a87644', '#d4a36a');

    // Left bar: Vereins-Aktivität
    const actPct = Math.max(0, Math.min(100, state.activity)) / 100;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7de894';
    ctx.font = `8px ${FONT}`;
    ctx.fillText(`AKTIVITÄT: ${Math.round(state.activity)}%`, 22, 24);
    outlinedBox(ctx, 20, 29, 240, 18, '#1a120d', '#7de894');
    r(ctx, 23, 32, 234 * actPct, 12, '#39b859');
    ctx.fillStyle = '#cbb595';
    ctx.font = `7px ${FONT}`;
    ctx.fillText(state.mode === 'young' ? 'ZIEL: 100%' : 'VERLUST BEI 100%', 22, 59);

    // Center: Level badge & Score
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6c453';
    ctx.font = `10px ${FONT}`;
    ctx.fillText(state.levelCfg.title, 480, 24);
    ctx.fillStyle = '#fff4d9';
    ctx.font = `8px ${FONT}`;
    ctx.fillText(`PUNKTE: ${state.score}`, 480, 41);
    if (state.mode === 'old') {
      ctx.fillStyle = '#ffe066';
      ctx.font = `7.5px ${FONT}`;
      ctx.fillText(`ENERGIE: ${Math.round(state.energy)}%  |  BIER-PEGEL: ${state.pegel}/3`, 480, 58);
    } else {
      ctx.fillStyle = state.parryWindow ? '#7de894' : '#cbd5e0';
      ctx.font = `7.5px ${FONT}`;
      ctx.fillText(state.parryWindow ? '>>> JETZT KONTERN! [SPACE / 5] <<<' : `COMBO: x${state.combo}`, 480, 58);
    }

    // Right bar: Jugend-Motivation
    const motPct = Math.max(0, Math.min(100, state.motivation)) / 100;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff8787';
    ctx.font = `8px ${FONT}`;
    ctx.fillText(`MOTIVATION: ${Math.round(state.motivation)}%`, 938, 24);
    outlinedBox(ctx, 700, 29, 240, 18, '#1a120d', '#ff8787');
    r(ctx, 703, 32, 234 * motPct, 12, motPct < 0.3 ? '#d62828' : '#f07167');
    ctx.fillStyle = '#cbb595';
    ctx.font = `7px ${FONT}`;
    ctx.fillText(state.mode === 'old' ? 'ZIEL: 0%' : 'VERLUST BEI 0%', 938, 59);
  }

  // Bottom 5-slot Retro Action Bar
  function drawActionBar(ctx, actions, rects, state, t) {
    r(ctx, 0, 404, 960, 136, '#1c120b');
    r(ctx, 0, 404, 960, 4, '#a87644');

    for (let i = 0; i < actions.length; i++) {
      const a = actions[i];
      const box = rects[i];
      const info = state.getActionState(a);
      const isHighlight = info.highlight;
      const ready = info.ready;

      const bg = isHighlight
        ? (Math.sin(t * 16) > 0 ? '#2b8a3e' : '#37b24d')
        : ready
          ? '#2e1f14'
          : '#1c140e';
      const border = isHighlight
        ? '#fff'
        : ready
          ? a.color
          : '#4f3b2b';

      outlinedBox(ctx, box.x, box.y, box.w, box.h, bg, border, ready ? 'rgba(255,255,255,0.2)' : null);

      // Cooldown / Charge overlay bar
      if (info.progress !== null && info.progress < 1) {
        if (info.isCharge) {
          r(ctx, box.x + 4, box.y + box.h - 10, (box.w - 8) * info.progress, 6, '#f6c453');
        } else {
          ctx.fillStyle = 'rgba(0,0,0,0.52)';
          r(ctx, box.x + 3, box.y + 3, box.w - 6, (box.h - 6) * (1 - info.progress));
        }
      }

      // Hotkey badge
      r(ctx, box.x + 6, box.y + 6, 20, 18, '#140c06');
      ctx.fillStyle = '#f6c453';
      ctx.font = `9px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(a.key, box.x + 16, box.y + 19);

      // Icon
      ctx.save();
      ctx.globalAlpha = ready || isHighlight ? 1 : 0.45;
      drawIcon(ctx, a.icon, box.x + box.w / 2, box.y + 42, t);
      ctx.restore();

      // Label
      ctx.fillStyle = ready || isHighlight ? '#fff8eb' : '#8c7a69';
      ctx.font = `8.5px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(a.label, box.x + box.w / 2, box.y + 78);

      // Sub text (cost / status)
      ctx.fillStyle = isHighlight ? '#fff' : (ready ? '#ffd166' : '#a6927f');
      ctx.font = `7px ${FONT}`;
      ctx.fillText(info.subText || a.sub, box.x + box.w / 2, box.y + 96);
    }
  }

  // Modal Overlay for LEVEL_WIN / GAME_OVER
  function drawEndOverlay(ctx, w, h, isWin, levelCfg, mode, score, stats, nextRect, menuRect, t) {
    ctx.fillStyle = 'rgba(10, 7, 5, 0.78)';
    ctx.fillRect(0, 0, w, h);

    const accent = isWin ? '#7de894' : '#ff6b6b';
    outlinedBox(ctx, 160, 88, 640, 356, '#261810', accent, '#fff');

    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = `20px ${FONT}`;
    ctx.fillText(isWin ? `${levelCfg.title} GESCHAFFT!` : `${levelCfg.title} VERLOREN!`, w / 2, 138);

    ctx.fillStyle = '#fff4d9';
    ctx.font = `9.5px ${FONT}`;
    const line1 = isWin
      ? (mode === 'old'
          ? 'Ruhe am Stammtisch! Die Jugend isst brav Schnitzel.'
          : 'Mega! SOTA, Field Day & Contest stehen im Kalender!')
      : (mode === 'old'
          ? 'Katastrophe! Die Jugend hat einen Field Day beschlossen!'
          : 'Demotiviert... Manfred & Herbert haben gewonnen.');
    ctx.fillText(line1, w / 2, 180);

    // Character cameo
    if (isWin && mode === 'old') {
      drawManfred(ctx, 430, 224, { talking: 1, eating: 0, drinking: 0, flash: 0, telegraph: 0 }, t, 0.55);
      drawHerbert(ctx, 530, 224, { talking: 0, telegraph: 0, slam: 1, flash: 0 }, t, 0.55);
    } else if (isWin && mode === 'young') {
      drawYoungOp(ctx, 480, 226, window.GAME_CONTENT.YOUNG_VARIANTS[0], { talking: 1, pitchProgress: 0.6, motivationRatio: 1 }, t, 0.62);
    } else if (!isWin && mode === 'old') {
      drawYoungOp(ctx, 480, 226, window.GAME_CONTENT.YOUNG_VARIANTS[2], { talking: 1, pitchProgress: 0.8, motivationRatio: 1 }, t, 0.62);
    } else {
      drawManfred(ctx, 430, 224, { talking: 1, eating: 0, drinking: 0, flash: 0, telegraph: 0 }, t, 0.55);
      drawHerbert(ctx, 530, 224, { talking: 1, telegraph: 0, slam: 1, flash: 0 }, t, 0.55);
    }

    ctx.fillStyle = '#f6c453';
    ctx.font = `10px ${FONT}`;
    ctx.fillText(`GESAMTPUNKTE: ${score}`, w / 2, 310);
    ctx.fillStyle = '#d6c2a5';
    ctx.font = `8px ${FONT}`;
    ctx.fillText(
      mode === 'old'
        ? `Schnitzel: ${stats.schnitzel}  •  Bier: ${stats.beers}  •  TKG-Akten: ${stats.tkgSlams}`
        : `Aktivitäten: ${stats.youngMoves}  •  Konter: ${stats.parries}`,
      w / 2, 333
    );

    // Buttons
    outlinedBox(ctx, nextRect.x, nextRect.y, nextRect.w, nextRect.h, isWin ? '#28a745' : '#c84b31', '#fff');
    ctx.fillStyle = '#fff';
    ctx.font = `10px ${FONT}`;
    ctx.fillText(isWin ? 'NÄCHSTER CLUBABEND [ENTER]' : 'NOCHMAL VERSUCHEN [ENTER]', nextRect.x + nextRect.w / 2, nextRect.y + 26);

    outlinedBox(ctx, menuRect.x, menuRect.y, menuRect.w, menuRect.h, '#402c1e', '#a87644');
    ctx.fillStyle = '#ffe599';
    ctx.font = `9px ${FONT}`;
    ctx.fillText('HAUPTMENÜ [ESC]', menuRect.x + menuRect.w / 2, menuRect.y + 22);
  }

  window.Sprites = {
    drawManfred,
    drawHerbert,
    drawYoungOp,
    drawTitleScreen,
    drawGasthausExterior,
    drawWirtshausInterior,
    drawSpeechBubble,
    drawHud,
    drawActionBar,
    drawEndOverlay,
    outlinedBox,
    FONT
  };
})();
