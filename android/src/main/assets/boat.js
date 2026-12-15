function boat(c, x, y, a, color) {
c.save();
c.translate(x, y);
c.rotate(a);

// Gölge + Beyaz gövde (32x62, yukarı bakan)
c.shadowColor = 'rgba(0,15,35,0.35)';
c.shadowBlur = 8;
c.shadowOffsetY = 4;
c.beginPath();
c.moveTo(0, -31);
c.bezierCurveTo(13, -19, 16, 2, 14, 24);
c.lineTo(11, 26);
c.lineTo(-11, 26);
c.lineTo(-14, 24);
c.bezierCurveTo(-16, 2, -13, -19, 0, -31);
c.closePath();
c.fillStyle = '#f8fafc';
c.fill();
c.shadowColor = 'transparent';
c.lineWidth = 1.2;
c.strokeStyle = '#cbd5e1';
c.stroke();

// Renkli yarış şeridi ve yan çizgiler
c.fillStyle = color;
c.beginPath();
c.moveTo(0, -28);
c.lineTo(4.5, -10);
c.lineTo(2.4, -10);
c.lineTo(0, -21);
c.lineTo(-2.4, -10);
c.lineTo(-4.5, -10);
c.closePath();
c.fill();
c.fillRect(-13.5, 12, 2.2, 11);
c.fillRect(11.3, 12, 2.2, 11);

// Kokpit ve koltuklar
c.fillStyle = '#e2e8f0';
c.fillRect(-9.5, -3, 19, 24);
c.fillStyle = color;
c.fillRect(-8.5, 13, 17, 6);
c.fillStyle = '#ffffff';
c.fillRect(-7.5, 2, 6, 7);
c.fillRect(1.5, 2, 6, 7);

// Kavisli ön cam
c.beginPath();
c.moveTo(-10.5, 1);
c.quadraticCurveTo(0, -12, 10.5, 1);
c.lineTo(8.5, 4);
c.quadraticCurveTo(0, -5.5, -8.5, 4);
c.closePath();
c.fillStyle = '#0f172a';
c.fill();
c.strokeStyle = '#7dd3fc';
c.lineWidth = 1;
c.stroke();

// Çift dıştan takma motor
c.fillStyle = '#334155';
c.fillRect(-7.5, 25, 5.5, 6);
c.fillRect(2, 25, 5.5, 6);
c.fillStyle = '#94a3b8';
c.fillRect(-6.5, 26, 3.5, 2.2);
c.fillRect(3, 26, 3.5, 2.2);

c.restore();
}
