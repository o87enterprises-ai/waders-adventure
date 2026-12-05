import Phaser from 'phaser';
import { randomWord } from '../../storage/wordBank.js';
import { makePuzzle, maskWord } from '../words.js';
import { createSpellPad } from '../spellPad.js';
import { addBackground, playMusic, sfx } from '../audio.js';
import { LEVELS, completeLevel, showIntro } from '../campaign.js';
import { clueFor, sentenceFor, speak, vowelReminder, VOWEL_KEYWORDS } from '../hints.js';

export class FighterScene extends Phaser.Scene {
  constructor() { super('FighterScene'); }

  create(data) {
    const { width, height } = this.scale;
    this.levelIdx = data?.level ?? 0;
    const L = LEVELS[this.levelIdx];
    this.enemyName = L.enemy || 'DOOM';
    this.wadeHP = 3;
    this.doomHP = L.hp || 3;
    this.tier = L.tier;
    this.pad = null;
    this.recentWords = [];

    addBackground(this, 'bgArena', 0x1a0033);
    playMusic(this, 'music-arena');

    this.wade = this.add.image(width * 0.2, height * 0.62, 'wade').setScale(2);
    this.doom = this.add.image(width * 0.8, height * 0.62, 'doom').setScale(L.scale || 2).setFlipX(true);

    this.wadeHPText = this.add.text(30, 20, '', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#00ffff'
    });
    this.doomHPText = this.add.text(width - 30, 20, '', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#ff00ff'
    }).setOrigin(1, 0);

    // The arena background has neon signs painted on it; a dark panel keeps the hint text readable.
    this.add.rectangle(width / 2, 192, 780, 104, 0x000000, 0.6).setStrokeStyle(3, 0xffe066, 0.5);

    this.promptText = this.add.text(width / 2, 110, '', {
      fontFamily: '"Press Start 2P"', fontSize: '48px', color: '#ffff00',
      stroke: '#000', strokeThickness: 8
    }).setOrigin(0.5);

    this.clueText = this.add.text(width / 2, 160, '', {
      fontFamily: '"Press Start 2P"', fontSize: '13px', color: '#ffffff',
      stroke: '#000', strokeThickness: 4, align: 'center', wordWrap: { width: 740 }, lineSpacing: 6
    }).setOrigin(0.5);
    this.sentenceText = this.add.text(width / 2, 192, '', {
      fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#ffe066',
      stroke: '#000', strokeThickness: 4, align: 'center', wordWrap: { width: 740 }, lineSpacing: 4
    }).setOrigin(0.5);
    this.add.text(width / 2 + 330, 110, '🔊', { fontSize: '36px' }).setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => speak(this.currentWord));

    this.feedbackText = this.add.text(width / 2, 228, '', {
      fontFamily: '"Press Start 2P"', fontSize: '15px', color: '#fff'
    }).setOrigin(0.5);

    this.updateHP();

    const menuBtn = this.add.text(width / 2, 20, '⌂ MENU', {
      fontFamily: '"Press Start 2P"', fontSize: '12px', color: '#fff',
      backgroundColor: '#333366', padding: { x: 8, y: 6 }
    }).setOrigin(0.5, 0).setInteractive({ useHandCursor: true });
    menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('MenuScene'));

    this.nextRound();
    showIntro(this, this.levelIdx);
  }

  nextRound() {
    this.pad?.destroy();
    this.feedbackText.setText('');
    const word = randomWord(this.recentWords, this.tier);
    this.recentWords.push(word);
    if (this.recentWords.length > 6) this.recentWords.shift();

    const puzzle = makePuzzle(word, this.tier);
    this.currentWord = word;
    this.showWord(puzzle, 0);
    this.clueText.setText(clueFor(word));
    this.sentenceText.setText(sentenceFor(word));
    speak(word);

    this.pad = createSpellPad(this, puzzle, {
      y: this.scale.height - 70,
      captions: this.tier <= 1 ? VOWEL_KEYWORDS : null,
      onProgress: (n) => this.showWord(puzzle, n),
      onDone: (ok, picked) => (ok ? this.onCorrect() : this.onWrong(picked, puzzle))
    });
  }

  showWord(puzzle, filled) {
    this.promptText.setScale(1).setText(maskWord(puzzle, filled));
    this.promptText.setScale(Math.min(1, 560 / this.promptText.width));
  }

  onCorrect() {
    this.feedbackText.setText(`YES!  ${this.currentWord.toUpperCase()}`).setColor('#00ff66');
    this.tweens.add({
      targets: this.wade,
      x: this.wade.x + 200,
      duration: 220,
      yoyo: true,
      ease: 'Power2',
      onYoyo: () => {
        sfx(this, 'sfx-punch');
        sfx(this, 'sfx-correct', 0.5);
        this.doomHP = Math.max(0, this.doomHP - 1);
        this.updateHP();
        this.cameras.main.shake(160, 0.012);
        this.doom.setTint(0xff0000);
        this.time.delayedCall(220, () => this.doom.clearTint());
      },
      onComplete: () => this.checkWin()
    });
  }

  onWrong(picked, puzzle) {
    const vowel = this.currentWord[puzzle.blanks[0]];
    const why = this.tier <= 1 ? vowelReminder(this.currentWord, vowel) : `It's ${this.currentWord.toUpperCase()}`;
    this.feedbackText.setText(`Not ${picked.toUpperCase()}! ${why}`).setColor('#ff6666');
    this.time.delayedCall(350, () => speak(this.currentWord));
    this.tweens.add({
      targets: this.doom,
      x: this.doom.x - 200,
      duration: 220,
      yoyo: true,
      ease: 'Power2',
      onYoyo: () => {
        sfx(this, 'sfx-punch');
        sfx(this, 'sfx-wrong', 0.5);
        this.wadeHP = Math.max(0, this.wadeHP - 1);
        this.updateHP();
        this.cameras.main.shake(160, 0.012);
        this.wade.setTint(0xff0000);
        this.time.delayedCall(220, () => this.wade.clearTint());
      },
      onComplete: () => this.checkWin()
    });
  }

  updateHP() {
    this.wadeHPText.setText('WADE ' + '♥'.repeat(this.wadeHP));
    this.doomHPText.setText('♥'.repeat(this.doomHP) + ' ' + this.enemyName);
  }

  checkWin() {
    if (this.doomHP <= 0) completeLevel(this, this.levelIdx, 50 + this.wadeHP * 10);
    else if (this.wadeHP <= 0) this.endGame('OUCH! TRY AGAIN', '#ff1744');
    else this.time.delayedCall(1200, () => this.nextRound());
  }

  endGame(msg, color) {
    const { width, height } = this.scale;
    this.sound.stopAll();
    sfx(this, 'sfx-lose');
    this.add.rectangle(0, 0, width, height, 0x000000, 0.75).setOrigin(0);
    this.add.text(width / 2, height / 2 - 40, msg, {
      fontFamily: '"Press Start 2P"', fontSize: '42px', color,
      stroke: '#000', strokeThickness: 6
    }).setOrigin(0.5);
    this.add.text(width / 2, height / 2 + 50, 'Tap to retry this level', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#fff'
    }).setOrigin(0.5);
    const retry = () => this.scene.restart({ level: this.levelIdx });
    this.time.delayedCall(500, () => {
      this.input.once('pointerdown', retry);
      this.input.keyboard.once('keydown', retry);
    });
  }
}
