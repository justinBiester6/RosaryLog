// Prayers (traditional English forms) and the mysteries with a Scripture
// passage and the fruit traditionally associated with each.

export const PRAYERS = {
  sign: {
    name: 'Sign of the Cross',
    text: 'In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
  },
  creed: {
    name: "Apostles' Creed",
    text: 'I believe in God, the Father Almighty, Creator of heaven and earth; and in Jesus Christ, His only Son, our Lord; who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into hell; the third day He rose again from the dead; He ascended into heaven, and sits at the right hand of God, the Father almighty; from thence He shall come to judge the living and the dead. I believe in the Holy Spirit, the holy Catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.',
  },
  our: {
    name: 'Our Father',
    text: 'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.',
  },
  hail: {
    name: 'Hail Mary',
    text: 'Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.',
  },
  glory: {
    name: 'Glory Be',
    text: 'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.',
  },
  domOpen: {
    name: 'Dominican opening',
    text: '℣. Hail Mary, full of grace, the Lord is with thee.\n℟. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus.\n℣. O Lord, open my lips.\n℟. And my mouth will proclaim your praise.\n℣. O God, come to my assistance.\n℟. O Lord, make haste to help me.',
  },
  fatima: {
    name: 'O my Jesus',
    text: 'O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to heaven, especially those in most need of thy mercy.',
  },
  queen: {
    name: 'Hail, Holy Queen',
    text: 'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n℣. Pray for us, O holy Mother of God.\n℟. That we may be made worthy of the promises of Christ.',
  },
  final: {
    name: 'Let us pray',
    text: 'O God, whose only begotten Son, by His life, death, and resurrection, has purchased for us the rewards of eternal life; grant, we beseech thee, that meditating upon these mysteries of the most holy Rosary of the Blessed Virgin Mary, we may imitate what they contain and obtain what they promise, through the same Christ our Lord. Amen.',
  },
  sorrowsClose: {
    name: 'Closing versicle',
    text: '℣. Pray for us, O most sorrowful Virgin.\n℟. That we may be made worthy of the promises of Christ.',
  },
};

/* [title, Scripture, fruit] */
export const MYSTERIES = {
  joyful: [
    ['The Annunciation', 'Luke 1:26–38', 'Humility'],
    ['The Visitation', 'Luke 1:39–56', 'Love of neighbour'],
    ['The Nativity', 'Luke 2:1–20', 'Poverty of spirit'],
    ['The Presentation in the Temple', 'Luke 2:22–38', 'Obedience'],
    ['The Finding in the Temple', 'Luke 2:41–52', 'Joy in finding Jesus'],
  ],
  luminous: [
    ['The Baptism of the Lord', 'Matthew 3:13–17', 'Openness to the Holy Spirit'],
    ['The Wedding at Cana', 'John 2:1–12', 'To Jesus through Mary'],
    ['The Proclamation of the Kingdom', 'Mark 1:14–15', 'Repentance and trust in God'],
    ['The Transfiguration', 'Matthew 17:1–8', 'Desire for holiness'],
    ['The Institution of the Eucharist', 'Luke 22:14–20', 'Adoration'],
  ],
  sorrowful: [
    ['The Agony in the Garden', 'Matthew 26:36–46', "Conformity to God's will"],
    ['The Scourging at the Pillar', 'John 19:1', 'Purity'],
    ['The Crowning with Thorns', 'Matthew 27:27–31', 'Courage'],
    ['The Carrying of the Cross', 'Luke 23:26–32', 'Patience'],
    ['The Crucifixion', 'Luke 23:33–46', 'Perseverance'],
  ],
  glorious: [
    ['The Resurrection', 'Mark 16:1–8', 'Faith'],
    ['The Ascension', 'Acts 1:6–11', 'Hope'],
    ['The Descent of the Holy Spirit', 'Acts 2:1–13', 'Love of God'],
    ['The Assumption', 'Revelation 12:1', 'Grace of a happy death'],
    ['The Coronation of Mary', 'Revelation 12:1', "Trust in Mary's intercession"],
  ],
  'seven sorrows': [
    ['The Prophecy of Simeon', 'Luke 2:34–35', ''],
    ['The Flight into Egypt', 'Matthew 2:13–15', ''],
    ['The Loss of the Child Jesus in the Temple', 'Luke 2:43–45', ''],
    ['Mary meets Jesus on the way to Calvary', 'Luke 23:27', ''],
    ['The Crucifixion', 'John 19:25–30', ''],
    ['Jesus is taken down from the Cross', 'John 19:38', ''],
    ['The Burial of Jesus', 'John 19:40–42', ''],
  ],
};

export const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
