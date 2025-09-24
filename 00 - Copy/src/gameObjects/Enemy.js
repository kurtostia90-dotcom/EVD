export class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, 'enemy');

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.setCollideWorldBounds(true);
        this.setBounce(0.2);
        
        
        // Set the enemy size and display size
        this.setDisplaySize(80, 80);
        this.setSize(40, 40);
        
        // Enemy properties
        this.speed = 150;
        this.aggroRange = 100000;
        this.active = true;
    }

    update(player) {
        if (!this.active) return;

        // Calculate distance to player
        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            player.x, player.y
        );

        // Only follow if within aggro range
        if (distance <= this.aggroRange) {
            // Move towards player
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                player.x, player.y
            );

            const velocityX = Math.cos(angle) * this.speed;
            const velocityY = Math.sin(angle) * this.speed;

            this.setVelocity(velocityX, velocityY);

            // Flip sprite based on movement direction
            if (velocityX < 0) {
                this.flipX = true;
            } else {
                this.flipX = false;
            }
        } else {
            // Stop if player is out of range
            this.setVelocity(0);
        }
    }
}
