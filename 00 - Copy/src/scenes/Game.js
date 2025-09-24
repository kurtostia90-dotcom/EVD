import { Player } from '../gameObjects/Player.js';
import { Enemy } from '../gameObjects/Enemy.js';

export class Game extends Phaser.Scene {
    constructor() {
        super('Game');

        this.player = null;
        this.platforms = null;
        this.stars = null;
        this.manananggal = null;
        this.cursors = null;
        
        this.gameSpeed = 200;
        this.isGameOver = false;
        this.starsCollected = 0;
        
        this.scoreText = null;
        this.ground = null;
        this.background = null;
        this.enemy = null;

        // New variables for flower delivery mission
        this.flower = null;
        this.tombstone = null;
        this.carryingFlower = false;
        this.flowerDeliveredCount = 0;

        // Add comment text references
        this.flowerCommentText = null;
        this.tombstoneCommentText = null;

        this.platformPositions = []; // Store platform positions for random flower spawn

        this.enemySpeed = 100; // Initial enemy speed
        this.warningText = null; // For ghost speed warning
        this.warningTimer = null;
    }

    create() {
        this.isGameOver = false;
        this.starsCollected = 0;

        // Make the world larger
        this.physics.world.setBounds(0, 0, 2560, 720);
        
        // Create a larger background
        this.background = this.add.tileSprite(0, 0, 2560, 720, 'sky');
        this.background.setOrigin(0, 0);

        // Setup camera to follow player
        this.cameras.main.setBounds(0, 0, 2560, 720);

        this.platforms = this.physics.add.staticGroup();

        // Create a wider ground
        this.ground = this.add.tileSprite(0, 650, 2560, 70, 'ground');
        this.ground.setOrigin(0, 0);

        this.platforms.create(1280, 685, null).setSize(2560, 32).setVisible(false);

        // Add parkour platforms with more variety and quantity
        this.platformPositions = [
            { x: 400, y: 550, width: 200, height: 20 },
            { x: 700, y: 500, width: 200, height: 20 },
            { x: 1000, y: 450, width: 200, height: 20 },
            { x: 1300, y: 500, width: 200, height: 20 },
            { x: 1600, y: 450, width: 200, height: 20 },
            { x: 1900, y: 550, width: 200, height: 20 },
            { x: 2200, y: 500, width: 200, height: 20 },
            // More platforms for parkour
            { x: 300, y: 400, width: 120, height: 20 },
            { x: 600, y: 350, width: 120, height: 20 },
            { x: 900, y: 300, width: 120, height: 20 },
            { x: 1200, y: 350, width: 120, height: 20 },
            { x: 1500, y: 300, width: 120, height: 20 },
            { x: 1800, y: 350, width: 120, height: 20 },
            { x: 2100, y: 300, width: 120, height: 20 },
            { x: 2400, y: 350, width: 120, height: 20 }
        ];

        // Create all platforms
        this.platformPositions.forEach(platform => {
            const plat = this.platforms.create(platform.x, platform.y, 'platform');
            plat.setDisplaySize(platform.width, platform.height);
            plat.refreshBody();
            // Add some visual style
            plat.setTint(0x66ff00);
            // Make the platform body thinner and at the bottom to avoid head bumps
            plat.body.setSize(platform.width, 10); // 10px tall physics body
            plat.body.setOffset(0, platform.height - 10); // Move body to bottom of sprite
            // Make platform one-way (jump-through)
            plat.body.checkCollision.down = false;
            plat.body.checkCollision.left = false;
            plat.body.checkCollision.right = false;
        });

        this.player = new Player(this, 100, 600);
        this.player.setDepth(10);

        // Add enemy after player creation
        this.enemy = new Enemy(this, 900000000, 600); // Changed from 800 to 50
        this.enemy.setDepth(10);
        this.enemy.speed = this.enemySpeed; // Set initial speed

        // Place tombstone near the left edge (near arrow sign)
        this.tombstone = this.add.image(120, 655, 'tomb');
        this.tombstone.setScale(0.7);
        this.tombstone.setOrigin(0.5, 1);
        this.tombstone.setDepth(2);

        // Place arrow sign after tombstone
        this.arrowSign = this.add.image(260, 655, 'arrowSign');
        this.arrowSign.setScale(0.8);
        this.arrowSign.setOrigin(0.5, 1);
        this.arrowSign.setDepth(1);

        this.tomb = this.add.image(850, 655, 'tomb');
        this.tomb.setScale(0.7);
        this.tomb.setOrigin(0.5, 1);
        this.tomb.setDepth(1);

        this.tree = this.add.image(1500, 655, 'tree');
        this.tree.setScale(0.9);
        this.tree.setOrigin(0.5, 1);
        this.tree.setDepth(1);

        // Add more decorative elements spread across the world
        this.tree2 = this.add.image(2000, 655, 'tree');
        this.tree2.setScale(0.9);
        this.tree2.setOrigin(0.5, 1);
        this.tree2.setDepth(1);

        this.tomb2 = this.add.image(1200, 655, 'tomb');
        this.tomb2.setScale(0.7);
        this.tomb2.setOrigin(0.5, 1);
        this.tomb2.setDepth(1);

        this.stars = this.physics.add.group();

        this.manananggal = this.physics.add.sprite(-400, 600, null);
        this.manananggal.setTint(0x000000);
        this.manananggal.setSize(60, 60);
        this.manananggal.setDisplaySize(60, 60);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.stars, this.platforms);
        this.physics.add.collider(this.enemy, this.platforms);
        this.physics.add.overlap(this.player, this.stars, this.collectStar, null, this);
        
        // Add enemy collision
        this.physics.add.overlap(
            this.player,
            this.enemy,
            this.handleEnemyCollision,
            null,
            this
        );

        // Add overlap for flower collection (now just sets a flag for proximity)
        this.physics.add.overlap(this.player, this.flower, this.onFlowerOverlap, null, this);

        // Add invisible physics body for tombstone for overlap detection (now just sets a flag for proximity)
        this.tombstoneZone = this.physics.add.staticImage(this.tombstone.x, this.tombstone.y - 40, null)
            .setSize(60, 80)
            .setVisible(false);
        this.physics.add.overlap(this.player, this.tombstoneZone, this.onTombstoneOverlap, null, this);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        
        // Add WAD keys
        this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);

        // Key for interaction
        this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);

        // Replace the existing UI text creation with these:
        this.scoreText = this.add.text(16, 16, 'Agimat Collected: 0', {
            fontSize: '28px',
            color: '#FFD700',
            fontFamily: 'Arial Black',
            stroke: '#000000',
            strokeThickness: 3,
            shadow: { offsetX: 2, offsetY: 2, color: '#000000', blur: 5, fill: true }
        }).setScrollFactor(0); // This makes it stick to the camera

        this.instructionText = this.add.text(16, 56, '🌟 SPACE to jump | Collect falling stars!', {
            fontSize: '20px',
            color: '#FFFFFF',
            fontFamily: 'Arial',
            stroke: '#000000',
            strokeThickness: 2
        }).setScrollFactor(0); // This makes it stick to the camera

      /*  this.time.addEvent({
            delay: 20000,
            
            callbackScope: this,
            loop: true
        }) */

        // Place flower at a random platform
        this.spawnFlower();

        // Add comment texts (hidden by default)
        this.flowerCommentText = this.add.text(0, 0, 'Press E to Grab the flower', {
            fontSize: '22px',
            color: '#fff',
            fontFamily: 'Arial Black',
            stroke: '#000',
            strokeThickness: 4,
            backgroundColor: 'rgba(255,105,180,0.7)',
            padding: { left: 8, right: 8, top: 4, bottom: 4 }
        }).setOrigin(0.5, 1).setVisible(false).setDepth(100);

        this.tombstoneCommentText = this.add.text(0, 0, 'Press E to Give the flower', {
            fontSize: '22px',
            color: '#fff',
            fontFamily: 'Arial Black',
            stroke: '#000',
            strokeThickness: 4,
            backgroundColor: 'rgba(100,200,255,0.7)',
            padding: { left: 8, right: 8, top: 4, bottom: 4 }
        }).setOrigin(0.5, 1).setVisible(false).setDepth(100);

        // Warning text for ghost speed up (hidden by default)
        this.warningText = this.add.text(
            this.cameras.main.centerX, 120,
            '',
            {
                fontSize: '36px',
                color: '#ff3333',
                fontFamily: 'Arial Black',
                stroke: '#000',
                strokeThickness: 6,
                align: 'center',
                backgroundColor: 'rgba(0,0,0,0.5)',
                padding: { left: 12, right: 12, top: 6, bottom: 6 }
            }
        ).setOrigin(0.5).setScrollFactor(0).setDepth(200).setVisible(false);
    }

    // Track proximity for flower and tombstone
    onFlowerOverlap(player, flower) {
        this.nearFlower = true;
    }
    onTombstoneOverlap(player, zone) {
        this.nearTombstone = true;
    }

    spawnFlower() {
        // Remove existing flower if any
        if (this.flower) {
            this.flower.destroy();
        }
        // Pick a random platform for the flower to spawn on
        const platforms = this.platformPositions;
        const idx = Phaser.Math.Between(0, platforms.length - 1);
        const plat = platforms[idx];
        // Place flower on top of the chosen platform
        const flowerX = plat.x;
        const flowerY = plat.y - plat.height / 2 - 20; // 20px above platform

        this.flower = this.physics.add.sprite(flowerX, flowerY, 'star'); // Use 'star' as placeholder, replace with 'flower' if available
        this.flower.setDisplaySize(40, 40);
        this.flower.body.setAllowGravity(false);
        this.flower.setDepth(5);
        this.flower.setAlpha(1);
        this.flower.setTint(0xFF69B4); // Pink tint for flower look
        this.flowerCollected = false;
        this.nearFlower = false;
        this.nearTombstone = false;

        // Always set up overlap for new flower
        this.physics.add.overlap(this.player, this.flower, this.onFlowerOverlap, null, this);
    }

    collectFlower(player, flower) {
        if (this.carryingFlower) return;
        this.carryingFlower = true;
        flower.setVisible(false);
        flower.body.enable = false;
        // Optionally, show flower above player
        this.flowerIcon = this.add.image(player.x, player.y - 50, 'star')
            .setDisplaySize(30, 30)
            .setTint(0xFF69B4)
            .setDepth(20);
    }

    deliverFlower(player, tombstoneZone) {
        if (!this.carryingFlower) return;
        this.carryingFlower = false;
        this.flowerDeliveredCount++;
        if (this.flowerIcon) {
            this.flowerIcon.destroy();
        }
        // Drop a star on the tombstone
        const star = this.physics.add.sprite(this.tombstone.x, this.tombstone.y - 60, 'star');
        star.setDisplaySize(40, 40);
        star.setAlpha(0.9);
        star.setDepth(10);
        star.setBounce(0.5);
        star.setCollideWorldBounds(true);
        this.stars.add(star);

        // Animate star dropping
        this.tweens.add({
            targets: star,
            y: this.tombstone.y - 20,
            duration: 500,
            ease: 'Bounce'
        });

        // Update score text or show a message
        this.scoreText.setText('Flowers Delivered: ' + this.flowerDeliveredCount);

        // Spawn a new flower after a short delay
        this.time.delayedCall(1000, () => {
            this.spawnFlower();
            // No need to re-add overlap here, spawnFlower does it
        });
    }

    update() {
        if (this.isGameOver) return;

        // Handle player movement with both arrow keys and WAD
        if (this.cursors.left.isDown || this.keyA.isDown) {
            this.player.moveLeft();
        }
        else if (this.cursors.right.isDown || this.keyD.isDown) {
            this.player.moveRight();
        }
        else {
            this.player.idle();
        }

        if (this.cursors.up.isDown || this.spaceKey.isDown || this.keyW.isDown) {
            this.player.jump();
        }

        // Update enemy if it exists
        if (this.enemy) {
            this.enemy.update(this.player);
        }

        if (this.starsCollected >= 10) {
            this.victory();
        }

        // Update flower icon position if carrying
        if (this.carryingFlower && this.flowerIcon) {
            this.flowerIcon.x = this.player.x;
            this.flowerIcon.y = this.player.y - 50;
        }

        // Reset proximity flags each frame
        this.nearFlower = false;
        this.nearTombstone = false;

        // Manually trigger overlap checks for flower and tombstone
        if (this.flower && this.flower.visible) {
            this.physics.world.overlap(this.player, this.flower, this.onFlowerOverlap, null, this);
        }
        if (this.tombstoneZone) {
            this.physics.world.overlap(this.player, this.tombstoneZone, this.onTombstoneOverlap, null, this);
        }

        // Collect flower with E key when near
        if (this.nearFlower && !this.carryingFlower && Phaser.Input.Keyboard.JustDown(this.keyE)) {
            this.collectFlower(this.player, this.flower);
        }

        // Deliver flower with E key when near tombstone and carrying
        if (this.nearTombstone && this.carryingFlower && Phaser.Input.Keyboard.JustDown(this.keyE)) {
            this.deliverFlower(this.player, this.tombstoneZone);
        }

        // --- Contextual Comments for Flower and Tombstone ---
        // Show "Press E to Grab the flower" if near flower and not carrying, and only while player is near
        if (this.nearFlower && !this.carryingFlower && this.flower && this.flower.visible) {
            this.flowerCommentText.setPosition(this.flower.x, this.flower.y - 50);
            this.flowerCommentText.setVisible(true);
        } else {
            this.flowerCommentText.setVisible(false);
        }

        // Show "Press E to Give the flower" if near tombstone AND carrying flower
        if (this.nearTombstone && this.carryingFlower) {
            this.tombstoneCommentText.setPosition(this.tombstone.x, this.tombstone.y - 100);
            this.tombstoneCommentText.setVisible(true);
        } else {
            this.tombstoneCommentText.setVisible(false);
        }

        // Add platform debugging helper text
       if (this.player.body.onFloor()) {
            this.instructionText.setText('🌟 SPACE/W to jump | Arrow Keys/AD to move');
        } else {
            this.instructionText.setText('🌟 SPACE/W to jump | Arrow Keys/AD to move');   
        }

        // --- Enemy speed scaling with score ---
        // Increase enemy speed at certain score thresholds
        const speedThresholds = [
            { score: 2, speed: 140 },
            { score: 4, speed: 180 },
            { score: 6, speed: 220 },
            { score: 8, speed: 260 },
            { score: 10, speed: 320 }
        ];
        let newSpeed = this.enemySpeed;
        for (let i = speedThresholds.length - 1; i >= 0; i--) {
            if (this.starsCollected >= speedThresholds[i].score) {
                newSpeed = speedThresholds[i].speed;
                break;
            }
        }
        if (this.enemy && this.enemy.speed !== newSpeed) {
            this.enemy.speed = newSpeed;
            this.enemySpeed = newSpeed;
            this.showGhostSpeedWarning();
        }
    }

    showGhostSpeedWarning() {
        // Show warning text for a short time
        this.warningText.setText('⚠️ The GHOST increases his speed!');
        this.warningText.setVisible(true);

        if (this.warningTimer) {
            this.warningTimer.remove(false);
        }
        this.warningTimer = this.time.delayedCall(1800, () => {
            this.warningText.setVisible(false);
        });
    }

    spawnStar() {
        const randomX = Phaser.Math.Between(400, 800);
        const randomY = Phaser.Math.Between(300, 400);

        const star = this.physics.add.sprite(randomX, randomY, 'star');
        star.setDisplaySize(40, 40);
        star.body.setSize(40, 40);
        star.setBounce(0.3);
        star.setCollideWorldBounds(true);
        
        this.stars.add(star);
        star.setAlpha(0.9);

        this.tweens.add({
            targets: star,
            alpha: { from: 0.7, to: 1 },
            duration: 1000,
            yoyo: true,
            repeat: -1
        });
    }

    collectStar(player, star) {
        star.destroy();
        this.starsCollected++;
        this.scoreText.setText('Agimat Collected: ' + this.starsCollected);
        console.log('Star collected! Total:', this.starsCollected);
    }

    handleEnemyCollision(player, enemy) {
        this.gameOver();
    }

    victory() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        const cx = this.cameras.main.centerX;
        const cy = this.cameras.main.centerY;

        this.add.rectangle(cx, cy, 1280, 720, 0x228B22, 0.8)
            .setScrollFactor(0);
        this.add.text(cx, cy - 60, 'VICTORY!', {
            fontSize: '64px',
            color: '#ffffff',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 20, 'Miguel reached the village safely!', {
            fontSize: '32px',
            color: '#ffffff',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 90, 'All 10 Agimat collected!', {
            fontSize: '24px',
            color: '#ffff00',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 140, 'Press R to restart', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.input.keyboard.once('keydown-R', () => {
            this.scene.restart();
        });
    }

    gameOver() {
        if (this.isGameOver) return;
        this.isGameOver = true;

        const cx = this.cameras.main.centerX;
        const cy = this.cameras.main.centerY;

        this.add.rectangle(cx, cy, 1280, 720, 0x000000, 0.8)
            .setScrollFactor(0);
        this.add.text(cx, cy - 60, 'GAME OVER', {
            fontSize: '64px',
            color: '#ff0000',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 20, 'The GHOST caught Miguel!', {
            fontSize: '32px',
            color: '#ffffff',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 90, 'Agimat collected: ' + this.starsCollected + '/10', {
            fontSize: '24px',
            color: '#ffff00',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(cx, cy + 140, 'Press R to restart', {
            fontSize: '20px',
            color: '#ffffff',
            fontFamily: 'Arial'
        }).setOrigin(0.5).setScrollFactor(0);

        this.input.keyboard.once('keydown-R', () => {
            this.scene.restart();
        });
    }
}
