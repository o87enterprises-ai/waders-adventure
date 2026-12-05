// Letter tiles shared by the block prompt and the boss fights. The player picks the
// missing letters in order (tap or keyboard); the first wrong letter ends the attempt.
export function createSpellPad(scene, puzzle, { y, depth = 0, captions, onProgress, onDone }) {
  const { width } = scene.scale;
  const n = puzzle.tiles.length;
  const spacing = Math.min(100, (width - 40) / n);
  const size = Math.min(72, spacing - 6);
  let filled = 0;
  let over = false;
  const els = [];

  const pick = (letter) => {
    if (over) return;
    if (letter !== puzzle.word[puzzle.blanks[filled]]) {
      over = true;
      onDone(false, letter);
      return;
    }
    filled++;
    onProgress?.(filled);
    if (filled === puzzle.blanks.length) {
      over = true;
      onDone(true, letter);
    }
  };

  puzzle.tiles.forEach((letter, i) => {
    const x = width / 2 + (i - (n - 1) / 2) * spacing;
    const img = scene.add.image(x, y, 'vowelBtn').setDisplaySize(size, size)
      .setScrollFactor(0).setDepth(depth).setInteractive({ useHandCursor: true });
    img.on('pointerdown', () => pick(letter));
    const label = scene.add.text(x, y, letter.toUpperCase(), {
      fontFamily: '"Press Start 2P"', fontSize: `${Math.round(size * 0.4)}px`, color: '#000'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 1);
    els.push(img, label);
    if (captions?.[letter]) {
      els.push(scene.add.text(x, y + size / 2 + 10, captions[letter], {
        fontFamily: '"Press Start 2P"', fontSize: '9px', color: '#ffe066',
        stroke: '#000', strokeThickness: 3
      }).setOrigin(0.5).setScrollFactor(0).setDepth(depth + 1));
    }
  });

  // Phaser can re-emit a key event when several arrive in one frame; count each once,
  // and ignore auto-repeat from a held key.
  const seen = new WeakSet();
  const onKey = (e) => {
    if (e.repeat || seen.has(e)) return;
    seen.add(e);
    const k = e.key.toLowerCase();
    if (puzzle.tiles.includes(k)) pick(k);
  };
  // Delay the listener so a held movement key can't answer instantly.
  const timer = scene.time.delayedCall(150, () => scene.input.keyboard.on('keydown', onKey));

  return {
    destroy() {
      over = true;
      timer.remove();
      scene.input.keyboard.off('keydown', onKey);
      els.forEach((el) => el.destroy());
    }
  };
}
