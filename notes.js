// notes.js - "Why do the accounts differ?" notes (ARCHITECTURE §2.4). All entries are AI first drafts (draft: true)
// from public-domain Augustine and Calvin; quotes are verified verbatim by scripts/verify-quotes.js. Merged from
// data/drafts/batch-*.json by scripts/merge-drafts.js.
// Entries get status synced from data/notes-review.csv by scripts/review-sync.js.

export const NOTES = [
  {
    "id": "note:e003",
    "eventId": "e003",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "order",
      "detail"
    ],
    "summary": {
      "en": "Calvin lists four differences between the genealogies: the direction of the list, Matthew stopping at Abraham while Luke reaches Adam, Matthew's legal line with omissions against Luke's natural line, and differing names. Augustine says Joseph may have had two fathers, one who begot him and one who adopted him."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "they might easily perceive that Joseph may have had two fathers,--namely, one by whom he was begotten, and a second by whom he may have been adopted.",
        "locator": "Book II, Chapter III, §5",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Not to be too tedious, those two genealogies agree substantially with each other, but we must attend to four points of difference. The first is; Luke ascends by a retrograde order, from the last to the first, while Matthew begins with the source of the genealogy. The second is; Matthew does not carry his narrative beyond the holy and elect race of Abraham, [86] while Luke proceeds as far as Adam.",
        "locator": "in the discussion before the comment on Matthew 1:1 (heading: MATTHEW 1:1-17; LUKE 3:23-38), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e016",
    "eventId": "e016",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine treats Matthew's reason for settling in Galilee (fear of Archelaus) and Luke's (their own town, Nazareth) as compatible. He says the angel's words about the land of Israel were first understood as Judea, and the phrase could also cover Galilee."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For that was the first interpretation that could have been put upon the phrase, \"the land of Israel.\" But again, after ascertaining that Archelaus, the son of Herod, was reigning there, he declined to expose himself to such danger, inasmuch as this phrase, \"the land of Israel,\" was capable also of being so understood as to cover Galilee too, because the people of Israel were occupants of that territory as well as the other.",
        "locator": "Book II, Chapter IX, §22",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e020",
    "eventId": "e020",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says Mark omits \"in those days\" because nothing precedes his opening, while Luke dates the preaching of John more precisely by naming rulers. Calvin says Matthew and Mark do not show in which year of his age John began, and Luke does."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "he has given no recital of any series of events at the head of his Gospel immediately before this narrative, so that he might be understood to speak in reference to the dates of such events under the terms, \"In those days.\" [771] Luke, on the other hand, with greater precision has defined those times of the preaching or baptism of John, by means of the notes of the temporal power.",
        "locator": "Book II, Chapter VI, §19",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "It could not be gathered from Matthew and Mark in what year of his age John began to preach: but Luke shows sufficiently, that he was about thirty years of age.",
        "locator": "on Luke 3:1 (heading: MATTHEW 3:1-6; MARK 1:1-6; LUKE 3:1-6), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e021",
    "eventId": "e021",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Calvin reconciles Matthew and Mark, who place John's preaching in the wilderness, with Luke, who says he went into the country around the Jordan. He also observes that Matthew gives John's message as John spoke it, while the others report it in their own words."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Matthew and Mark do not speak of the preaching of John as extending beyond the wilderness, while Luke says, that he came into all the country around Jordan These statements may be reconciled by observing, that John discharged the office of teaching among the neighbors, with whom he dwelt; but that his Gospel spread more widely, and became known in many places, so that the report of it, in a short time, reached Jerusalem.",
        "locator": "following the comment on Luke 3:2 (heading: MATTHEW 3:1-6; MARK 1:1-6; LUKE 3:1-6), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      },
      {
        "source": "calvin",
        "text": "Matthew differs from the other two Evangelists in this respect, that he relates the substance of John's doctrine, as uttered by John himself, while they relate it in their own words;",
        "locator": "on Matthew 3:2 (heading: MATTHEW 3:1-6; MARK 1:1-6; LUKE 3:1-6), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e022",
    "eventId": "e022",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says differences in word order, or in what one writer states and another omits, are no contradiction, since the evangelists wrote as each recalled. Calvin says the rebuke was public for the sake of others, which is why Luke mentions the multitudes."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For although one writer may retain a certain order in the words, and another present a different one, there is surely no real contradiction in that. Nor, again, need there be any antagonism between the two, although one may state what another omits.",
        "locator": "Book II, Chapter XII, §27",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "As to the loud and open rebuke, which was administered to them in presence of all, it was for the sake of others; and that is the reason why Luke mentions, that it was addressed to multitudes, (Luke 3:7.)",
        "locator": "on Matthew 3:7 (continued) (heading: MATTHEW 3:7-10; LUKE 3:7-14), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e023",
    "eventId": "e023",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine asks whether Matthew's \"carry\" and the \"untie\" of Mark and Luke conflict, and concludes John may have said both, on one occasion or two. Calvin says the three evangelists give the discourse in the same words, Luke more fully because he explains the occasion."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "what should one suppose the correct interpretation to be put on the facts, but that John did give utterance to both these sentences, either on two different occasions or in one and the same connection?",
        "locator": "Book II, Chapter XII, §29",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "The three Evangelists relate the Baptist's discourse in the same words. In one respect, Luke's account is more full: for he opens it by explaining the occasion on which this discourse was delivered.",
        "locator": "before the comment on Matthew 3:11 (heading: MATTHEW 3:11-12; MARK 1:7-8; LUKE 3:15-18), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e024",
    "eventId": "e024",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording"
    ],
    "summary": {
      "en": "Augustine says Matthew reports the heavenly voice in the third person and Mark and Luke in the second, and that any of the forms may be the literal one since each gives the same sense. The variations also guard against misreading the saying."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "if you ask which of these different modes represents what was actually expressed by the voice, you may fix on whichever you will, provided only that you understand that those of the writers who have not reproduced the self-same form of speech have still reproduced the identical sense intended to be conveyed.",
        "locator": "Book II, Chapter XIV, §31",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e025",
    "eventId": "e025",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Luke gives the same account in a different order, leaving it uncertain which of the last two temptations came first, which does not matter; Mark mentions the angels that Luke omits. Calvin says the evangelists did not aim to keep the exact order of time."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This whole narrative is given also in a similar manner by Luke, although not in the same order. And this makes it uncertain which of the two latter temptations took place first",
        "locator": "Book II, Chapter XVI, §33",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "It is not of great importance, that Luke's narrative makes that temptation to be the second, which Matthew places as the third: for it was not the intention of the Evangelists to arrange the history in such a manner, as to preserve on all occasions, the exact order of time, but to draw up an abridged narrative of the events",
        "locator": "on Matthew 4:5 (heading: MATTHEW 4:5-11; MARK 1:13; LUKE 4:5-13), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e034",
    "eventId": "e034",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Calvin says Matthew's words seem at variance with John, who has Jesus and John teaching at the same time, but that the three evangelists pass over that short interval. Augustine says they leave unrecorded Jesus' first coming into Galilee and record a later one after John's imprisonment."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "From all this, however, we may gather, not that these three evangelists have made any statement opposed to the evangelist John, but only that they have left unrecorded the Lord's first advent in Galilee after His baptism",
        "locator": "Book II, Chapter XVIII, §42",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "These words appear to be at variance with the narrative of the Evangelist John, who declares, that John and Christ discharged the office of public teachers at the same time. But we have to observe, that our three Evangelists pass over in silence that short space of time, because John's course was not yet completed",
        "locator": "on Matthew 4:12 (heading: MATTHEW 4:12, 17; MARK 1:14-15; LUKE 3:19-20; 4:14), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e037",
    "eventId": "e037",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "emphasis"
    ],
    "summary": {
      "en": "Calvin notes that Matthew appears to differ a little from Mark and Luke about when Jesus began to preach, and answers that Matthew's \"from that time\" refers to the whole course of the narrative rather than to what immediately precedes."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Luke and Mark, again, relate, that he taught publicly in his own country. But the solution is easy; for the words which Matthew employs, apo tote, from that time, ought to be viewed as referring, not to what immediately precedes, but to the whole course of the narrative.",
        "locator": "on Mark 1:14 (heading: MATTHEW 4:12, 17; MARK 1:14-15; LUKE 3:19-20; 4:14), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e041",
    "eventId": "e041",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine reads Luke's miraculous catch as coming first, with the call in Matthew and Mark a separate later occasion after the men went back to fishing. Calvin holds all three give one history, since all agree the four became apostles."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Well, we are to understand by this, that what Luke introduces here was what took place first, and that these men were not called by the Lord on this occasion, but only that the prediction was uttered to Peter by himself, that he would be a fisher of men.",
        "locator": "Book II, Chapter XVII, §41",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "That it is the same history, which is given by the three Evangelists, is proved by many arguments: but we may mention one, which will be sufficient to satisfy any reader, who is not contentious. All the three agree in stating, that Peter and Andrew, James and John, were made apostles.",
        "locator": "on Matthew 4:18 (heading: MATTHEW 4:18-25; MARK 1:16-20; LUKE 5:1-11), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e042",
    "eventId": "e042",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark, with Luke in agreement, records the teaching in the synagogue and the unclean spirit that Matthew does not mention at this point. Calvin says Luke uses a milder phrase for the spirit throwing the man down, though both agree in meaning."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "He has likewise given us the account of the man out of whom the unclean spirit was cast; and after that the story of Peter's mother-in-law. In these things, moreover, Luke is in accord with him. [825] But Matthew has given us no notice of the evil spirit here.",
        "locator": "Book II, Chapter XVII, §35",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke uses a milder phrase, when the devil had thrown him down: but they agree perfectly as to the meaning; for the design of both was to show, that the devil went out of the man in a violent manner.",
        "locator": "on Mark 1:26 (heading: MARK 1:21-28; LUKE 4:31-36), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e043",
    "eventId": "e043",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order"
    ],
    "summary": {
      "en": "Augustine says Matthew gives no date for the incident, and that it need not have happened after the event it is recorded after. Calvin conjectures that Matthew does not relate it in its proper order, since Mark places it right after Jesus left the synagogue."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For we are certainly under no necessity of supposing that, because it is recorded after a certain event, it must also have happened in actual matter of fact after that event.",
        "locator": "Book II, Chapter XXI, §51",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "There is reason to conjecture, that Matthew does not relate this history in its proper order: for Mark expressly states, that there were only four disciples who attended Christ. Besides, when he left the synagogue, he went straight to Peter's house; which also shows clearly, that Matthew did not observe, with exactness, the order of time.",
        "locator": "on Mark 1:29 (heading: MATTHEW 8:14-18; MARK 1:29-39; LUKE 4:38-44), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e044",
    "eventId": "e044",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Calvin says Matthew touches briefly what Mark and Luke explain more fully, namely Christ's early withdrawal to a solitary place and the search for Him there, and he compares Matthew's \"other side\" with their account of His going through Galilee."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Matthew, I have no doubt, touches briefly what the others explain in a more ample and copious narrative. The other two state a circumstance, which is not noticed by Matthew that Christ withdrew privately, for the sake of retirement, into a desert place, before it was daylight.",
        "locator": "on Matthew 8:18 (heading: MATTHEW 8:14-18; MARK 1:29-39; LUKE 4:38-44), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e045",
    "eventId": "e045",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Calvin says Matthew returns here to the course of the history and places the healing of the leper about the time of the sermon on the mountain, while Mark and Luke relate the same event without mentioning the time."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "He had formerly said, that Christ went up into a mountain, (verse 1) then he threw, as it were, into one heap, many leading points of the doctrine of Christ; and now he adds that, about the time when he preached on the mountain, he healed a certain leper The same event is related by Mark and Luke, though they do not mention the time.",
        "locator": "on Matthew 8:1 (heading: MATTHEW 8:1-4; MARK 1:40-45; LUKE 5:12-16), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e046",
    "eventId": "e046",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Calvin says all three evangelists relate the same history, some circumstances being given more exactly by one than another. Augustine says the differing forms of address to the paralytic, \"son\" in Matthew and Mark and \"man\" in Luke, bring out the Lord's meaning more explicitly."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "for there is no room to doubt, that it is the same history which is related by the three Evangelists, though some circumstances may be more exactly related by one of them than by another.",
        "locator": "on Matthew 9:1 (heading: MATTHEW 9:1-8; MARK 2:1-12; LUKE 5:17-26), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      },
      {
        "source": "augustine",
        "text": "this only helps to bring out the Lord's meaning more explicitly. For these sins were [thus said to be] forgiven to the \"man,\" inasmuch as the very fact that he was a man would make it impossible for him to say, \"I have not sinned;\" and at the same time, that mode of address served to indicate that He who forgave sins to man was Himself God.",
        "locator": "Book II, Chapter XXV, §57",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e047",
    "eventId": "e047",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Calvin addresses an apparent difference between Levi's banquet and Luke's statement that he left all, saying Matthew gave himself fully to Christ yet kept his household affairs. Augustine says there is no contradiction, since Matthew is the same person as Levi."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "This appears to be at variance with what Luke relates, that he left all: but the solution is easy. Matthew disregarded every hinderance, and gave up himself entirely to Christ, but yet did not abandon the charge of his own domestic affairs.",
        "locator": "on Luke 5:29 (heading: MATTHEW 9:9-13; MARK 2:13-17; LUKE 5:27-32), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      },
      {
        "source": "augustine",
        "text": "There is no contradiction here; for Matthew is the same person with Levi.",
        "locator": "Book II, Chapter XXVI, §59",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e048",
    "eventId": "e048",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says the only semblance of discrepancy is whether Mark's mention of the Pharisees adds to Matthew's report, and explains that several parties may have been present and raised the question. Calvin says Luke has the Pharisees speaking and Mark appears to join both."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "The only semblance of a discrepancy that can be found here, is in the possibility of supposing that the mention of the Pharisees as having spoken along with the disciples of John is an addition of Mark's, while Matthew states only that the disciples of John expressed themselves to the above effect.",
        "locator": "Book II, Chapter XXVII, §62",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke represents the Pharisees as speaking: Mark appears to connect both.",
        "locator": "on Matthew 9:14 (heading: MATTHEW 9:14-17; MARK 2:18-22; LUKE 5:33-39), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e050",
    "eventId": "e050",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke give the plucking of grain without antagonism to Matthew, and that Matthew's \"at that time\", which they omit, makes it likelier Matthew keeps the order of occurrence while the others follow their recollection. Calvin says the fifth argument is related by Mark alone."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This is also given both by Mark and by Luke, in a way precluding any idea of antagonism. [1001] At the same time, these latter do not employ the definition \"at that time.\" That fact, consequently, may perhaps make it the more probable that Matthew has retained the order of actual occurrence here, and that the others have kept by the order of their own recollections",
        "locator": "Book II, Chapter XXXIV, §81",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "This Fifth argument is related by Mark alone.",
        "locator": "on Mark 2:27 (heading: Matthew 12:1-8; Mark 2:23-28; Luke 6:1-5), volume 2",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 2, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1846)",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e051",
    "eventId": "e051",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's words leave open how many days passed, so there is room for Luke's statement that the withered hand was healed on another Sabbath. Calvin says Mark explains Christ's anger by His grief at the blindness of their hearts."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "they leave the question undecided as to the number of days which may have elapsed between His passing from the aforesaid corn-field and His coming into their synagogue; and they express nothing as to His going there in direct and immediate succession. And thus space is offered us for getting in the narrative of Luke, who tells us that it was on another Sabbath that this man's hand was restored.",
        "locator": "Book II, Chapter XXXV, §82",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "To convince us that this was a just and holy anger, Mark explains the reason of it to be, that he was grieved on account of the blindness of their hearts.",
        "locator": "on Mark 3:5 (heading: Matthew 12:9-13; Mark 3:1-5; Luke 6:6-10), volume 2",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 2, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1846)",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e052",
    "eventId": "e052",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew alone records these facts, while Mark seems to keep somewhat to the historical order in telling how Jesus withdrew to the sea. He adds that it is not clear where each Gospel passes to a new subject."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "He is the only one that records these facts. The other two have advanced to other themes. Mark, it is true, seems to some extent to have kept by the historical order: for he tells us how Jesus, on discovering the malignant disposition which was entertained toward Him by the Jews, withdrew to the sea along with His disciples",
        "locator": "Book II, Chapter XXXVI, §83",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e053",
    "eventId": "e053",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Calvin says both evangelists record that Christ went up into the mountain and that Luke gives the reason, prayer. He offers two ways to understand Luke's statement that Jesus also named the twelve apostles."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Both the Evangelists say, that Christ went up into a mountain. Luke explains the cause to have been, that he might pray with greater freedom in his retirement, which he was accustomed to do frequently, as is evident from other passages.",
        "locator": "in the comment on both evangelists following Mark 3:13 (heading: MARK 3:13-19; LUKE 6:12-19), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      },
      {
        "source": "calvin",
        "text": "This may be explained in two ways: either that, at a subsequent period, when he introduced them into their office, he gave them this name, -- or that, with a view to their future rank, he bestowed on them this title, in order to inform them why they were separated from the ordinary class, and for what purpose they were destined.",
        "locator": "on Luke 6:13 (heading: MARK 3:13-19; LUKE 6:12-19), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e054",
    "eventId": "e054",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine proposes that the mountain of Matthew and the plain of Luke can describe one discourse given on a level spot on the mountain's slope. Calvin says the argument that the sermons differ, resting on mountain against plain, is light and frivolous."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "that then He came down in company with them, not indeed from the mountain itself, but from that said altitude on the mountain, into the plain--that is to say, into some level spot which was found on the slope of the mountain, and which was capable of accommodating great multitudes",
        "locator": "Book II, Chapter XIX, §47",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Those who think that Christ's sermon, which is here related, is different from the sermon contained in the sixth chapter of Luke's Gospel, rest their opinion on a very light and frivolous argument. Matthew states, that Christ spoke to his disciples on a mountain, while Luke seems to say, that the discourse was delivered on a plain.",
        "locator": "on Matthew 5:1 (heading: MATTHEW 5:1-12; LUKE 6:20-26), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e055",
    "eventId": "e055",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's report that the centurion came follows a familiar way of speaking, since one may be said to reach a person through friends, so the apparent discrepancy with Luke disappears. Calvin says a mere trifle has led some to make two miracles of one."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "The apparent discrepancy, however, will disappear if we look carefully into the matter, and observe that Matthew has simply held by a very familiar mode of expression.",
        "locator": "Book II, Chapter XX, §49",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Those who think that Matthew and Luke give different narratives, are led into a mistake by a mere trifle. The only difference in the words is, that Matthew says that the centurion came to him, while Luke says that he sent some of the Jews to plead in his name. But there is no impropriety in Matthew saying, that the centurion did what was done in his name and at his request.",
        "locator": "on Matthew 8:5 (heading: MATTHEW 8:5-13; LUKE 7:1-10), volume 1",
        "edition": "Commentary on a Harmony of the Evangelists, Matthew, Mark, and Luke, volume 1, tr. William Pringle (Calvin Translation Society, Edinburgh; CCEL plain-text edition, 1845)",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e057",
    "eventId": "e057",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order"
    ],
    "summary": {
      "en": "Augustine says Matthew and Luke both give John's message and Jesus' reply, but not in the same order, and it is not made clear which follows the order of recollection and which the historical succession."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "The order, however, is not the same. But it is not made clear which of them gives the order of his own recollections, and which keeps by the historical succession of the things themselves.",
        "locator": "Book II, Chapter XXXI, §78",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e061",
    "eventId": "e061",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Mark places the Beelzebub charge later than Matthew, either by recollection or after earlier omissions, and that Luke's \"finger of God\" carries the same sense as Spirit. Calvin says the Evangelists differ little in words but agree in substance."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "after certain other matters, recorded by himself alone, he introduces this incident also, either because he recalled it to mind in a different connection, and so appended it there, or because he had at first made certain omissions in his history, and after noticing these, took up this order of narration again.",
        "locator": "Book II, Chapter XXXVIII, §85",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Though the Evangelists differ a little as to words, there is a perfect agreement among them as to the substance of this discourse.",
        "locator": "on Matthew 12:29 (heading: Matthew 12:25-32; Mark 3:23-30; Luke 11:16-23; 12:10); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e063",
    "eventId": "e063",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's \"while He yet talked\" ties the visit to the preceding discourse, Mark follows that order, and Luke gives it by anticipation without fixing the time. Calvin says all three agree on the visit; Matthew has one messenger where Mark and Luke have several, with no inconsistency."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke has not kept the historical order in the report which he offers of this incident, but has given it by anticipation, and has narrated it as he recalled it to memory, at a point antecedent to the date of its literal occurrence.",
        "locator": "Book II, Chapter XL, §87",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Matthew relates that the message respecting their arrival was brought by one individual: Mark and Luke say that he was informed by many persons. But there is no inconsistency here; for the message which his mother sent to call him would be communicated, as usually happens, from one hand to another, till at length it reached him.",
        "locator": "on Matthew 12:46-50 (heading: MATTHEW 12:46-50; Mark 3:31-35; Luke 11:27-28; 8:19-21); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e064",
    "eventId": "e064",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's \"in that day\" and Mark's order place the parables right after the family visit, and Luke moves on without contradiction; differences of order follow historical or recollected sequence. Calvin notes that Luke softens Matthew's \"hath not\" saying by a slight change of words."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "And in the matter of the order of narration, although it is presented somewhat differently by the various evangelists, according as they have proceeded severally along the line of historical succession, or along that of the succession of recollection, I see as little reason for alleging any discrepancy of statement or any contradiction between any of the writers.",
        "locator": "Book II, Chapter XLI, §88",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "This may appear to be a harsh expression; but instead of saying, that what the ungodly have not is taken from them, Luke softens the harshness and removes the ambiguity by a slight change of the words: and whosoever hath not, even that which he thinketh that he hath shall be taken from him.",
        "locator": "on Matthew 13:12 (heading: Matthew 13:1-17; Mark 4:1-12, 24-25; Luke 8:1-10, 18; 10:23-24); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e065",
    "eventId": "e065",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says the three accounts word the rebuke about faith, the disciples' cry and the closing exclamation differently, with the same sense, and the words may have been spoken together or by different people. Calvin says Mark adds the other boats and all agree on the main fact."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Some parts of these stories are expressed, indeed, in different terms by the different writers, but the sense remains the same.",
        "locator": "Book II, Chapter XXIV, §55",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark says that other little ships crossed along with him: but that Christ entered into his own ship with his disciples Luke too quotes his words: Matthew is more concise. They agree, however, as to the leading fact, that Christ laid himself down to rest, and that, while he was asleep, a tempest suddenly arose.",
        "locator": "on Matthew 8:23 (heading: MATTHEW 8:23-27; MARK 4:35-41; LUKE 8:22-25); volume 1",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e066",
    "eventId": "e066",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Matthew's two men and the single man of Mark and Luke can be reconciled if one was better known, and that the differing words, the plural and singular address, and the swine on or around the mountain do not conflict. Calvin follows Augustine on the two men."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "with respect to the circumstance that Matthew states that there were two men who were afflicted with the legion of devils which received permission to go into the swine, whereas Mark and Luke instance only a single individual, we may suppose that one of these parties was a person of some kind of superior notability and repute, whose case was particularly lamented by that district, and for whose deliverance there was special anxiety.",
        "locator": "Book II, Chapter XXIV, §56",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "There is probability in the conjecture of Augustine, who thinks that there were two, but accounts for not more than one being mentioned here by saying, that this one was more generally known, and that the aggravation of his disease made the miracle performed on him the more remarkable.",
        "locator": "on Matthew 8:28 (heading: MATTHEW 8:28-34; MARK 5:1-20; LUKE 8:26-39); volume 1",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e067",
    "eventId": "e067",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Matthew keeps the order of time while Mark and Luke place this after the return across the lake, and that Matthew's \"already dead\" gives the father's mind briefly. Calvin says the main differences are the name Jairus and the father's report of death."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "the way to explain it is to suppose that, by reason of brevity in the narrative, Matthew has preferred to express it as if the Lord had been really asked to do what it is clear He did actually do, namely, raise the dead to life.",
        "locator": "Book II, Chapter XXVIII, §66",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "The only difference is, that the name of Jairus, which is withheld by Matthew, is mentioned by Mark and Luke; and that he represents the father as saying, My daughter is dead, while the other two say that she was in her last moments, and that, while he was bringing Christ, her death was announced to him on the road.",
        "locator": "on Matthew 9:18 (heading: MATTHEW 9:18-22; MARK 5:22-34; LUKE 8:40-48); volume 1",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e069",
    "eventId": "e069",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark gives this almost exactly as Matthew, except that the townspeople call him \"the carpenter\" where Matthew has \"the carpenter's son\", and both names could fit; Luke places the visit earlier. Calvin says Mark states the lack of miracles more strongly, yet both agree in substance."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Neither is there anything to marvel at in this, since He might quite fairly have have been designated by both these names. For in taking Him to be the son of a carpenter, they naturally also took Him to be a carpenter.",
        "locator": "Book II, Chapter XLII, §90",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark states it more emphatically, that he could not perform any miracle. But they are perfectly agreed as to the substance of what is said, that it was the impiety of Christ's countrymen that closed the door against the performance of a greater number of miracles among them.",
        "locator": "on Matthew 13:58 (heading: Matthew 13:53-58; Mark 6:1-6); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e070",
    "eventId": "e070",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says the staff Mark allows and Matthew and Luke forbid can bear two senses, and that the order of this section and the Nazareth visit is uncertain, since each writer may follow events or memory. Calvin says the apparent conflict over the staff comes from the word's varied senses."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Now this question admits of being solved on the principle of understanding that the staff which, according to Mark, was to be taken, bears one sense, and that the staff which, according to Matthew and Luke, was not to be taken with them, is to be interpreted in a different sense;",
        "locator": "Book II, Chapter XXX, §71",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "There is an appearance of contradiction as to the staff, or stick for, according to Mark, the staff is allowed, while according to Matthew and Luke it is refused. But there is an ambiguity in the use of the Hebrew word svt, (shebet;) and the Evangelists, though they wrote in Greek, used the word rha'bdos in various senses.",
        "locator": "on Matthew 10:9-10 (heading: MATTHEW 10:9-15; MARK 6:8-11; LUKE 9:3-5); volume 1",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e071",
    "eventId": "e071",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew has Herod himself speak to his servants, while Mark and Luke attribute the report to others, and Luke's perplexity can fit either reading; Mark and Luke place the section after the sending of the Twelve. Calvin infers from Luke that the conjecture came from the people."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "whereas Matthew makes Herod himself the speaker, the phrase being: \"He said unto his servants.\"",
        "locator": "Book II, Chapter XLIII, §91",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "From the words of Luke it may be inferred, that Herod did not of his own accord adopt this conjecture, but that it was suggested to him by a report which was current among the people.",
        "locator": "on Matthew 14:2 (heading: Matthew 14:1-2; Mark 6:14-16; Luke 9:7-9); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e072",
    "eventId": "e072",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says one account's omission does not conflict with another's addition, John's Philip and Mark's disciples can be read together, and Mark's hundreds and fifties against Luke's fifties is the whole against a part. Calvin says Mark and Luke give rest as the reason for withdrawing, Matthew John's death."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "One of these is found in the circumstance that Luke has stated that they were ordered to sit down by fifties, whereas Mark's version is that it was by hundreds and by fifties. This difference, however, creates no real difficulty. The truth is, that the one has reported simply a part, and the other has given the whole.",
        "locator": "Book II, Chapter XLVI, §98",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark and Luke differ somewhat from Matthew; for they describe the occasion of the journey to have been to give some repose to his disciples, after that they had returned from their embassy. But there is no contradiction here;",
        "locator": "on Matthew 14:13 (heading: Matthew 14:13-21; Mark 6:30-44; Luke 9:10-17); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e073",
    "eventId": "e073",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "order"
    ],
    "summary": {
      "en": "Augustine says John's withdrawal into the mountain after the miracle does not contradict Matthew's going up to pray, since the crowd had come down to level ground; Matthew's \"went up\" and John's \"departed\" differ only in words, and departing is no obstacle to prayer."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "it is surely evident that they had come down from the mountain to more level ground when those loaves were provided for the crowds. And consequently there is no contradiction between the statements made by Matthew and John as to His going up again to the mountain.",
        "locator": "Book II, Chapter XLVII, §100",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e074",
    "eventId": "e074",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says Mark's account is like Matthew's except that Peter's walking is not mentioned, and explains that Mark's \"would have passed by them\" draws out the disciples' cry for help. Calvin says Mark alone notes their blinded hearts and failure to understand about the loaves."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This is similar to Matthew's version, except that nothing is said as to Peter's walking upon the waters. But here we must see to it, that no difficulty be found in what Mark has stated regarding the Lord, namely, that, when He walked upon the waters, He would also have passed by them.",
        "locator": "Book II, Chapter XLVII, §99",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "For this reason Mark tells us, that their heart was blinded, and that they understood not about the loaves; for that miracle had given abundant evidence that Christ possessed divine power to assist his followers, and that he was careful to assist them, when necessity required.",
        "locator": "on Matthew 14:24 (heading: Matthew 14:22-33; Mark 6:45-52); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e075",
    "eventId": "e075",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording"
    ],
    "summary": {
      "en": "Augustine says Mark relates this in a way that raises no question of discrepancy: where one writer expresses something in a different form from the other, the sense stays identical."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This is also related by Mark, in a way which precludes the raising of any question about discrepancies. For anything expressed here by the one in a form differing from that used by the other, involves at least no departure from identity in sense.",
        "locator": "Book II, Chapter XLVIII, §102",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e077",
    "eventId": "e077",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Mark inverts the order of the two answers Christ gives, speaking first on the whole subject and then reproving the hypocrites; he adds that Matthew ascribes the request for explanation to Peter where Mark relates it as a question from all the disciples, in the same sense."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "There are here two answers that are given by Christ, the former of which is addressed, as we say, to the person; while the latter decides as to the fact and the question in hand. Mark inverts that order; for he first represents Christ as speaking on the whole subject, and afterwards adds the reproof which is directed against hypocrites.",
        "locator": "on Matthew 15:3 (heading: Matthew 15:1-9; Mark 7:1-13); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      },
      {
        "source": "calvin",
        "text": "What Matthew ascribes in a peculiar manner to Peter is related by Mark, in the same sense, as a question put by them all;",
        "locator": "on Matthew 15:15 (heading: Matthew 15:10-20; Mark 7:14-23; Luke 6:39); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e078",
    "eventId": "e078",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark alone places the woman's petition in a house, and reconciles this with Matthew by taking Jesus' silence in Matthew to cover his going out of the house. He adds that the reply about the children's bread came after the sayings Matthew records."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "unless it be found in the circumstance that he tells us how the Lord was in the house at the time when the said woman came to Him with the petition on behalf of her daughter.",
        "locator": "Book II, Chapter XLIX, §103",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "But when Matthew says that \"He answered her not a word,\" he has given us also to understand what neither of the two evangelists has related explicitly,--namely, the fact that during that silence which He maintained Jesus went out of the house.",
        "locator": "Book II, Chapter XLIX, §103",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e079",
    "eventId": "e079",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says the feeding of the four thousand, being recorded alongside the five thousand, causes no difficulty, since both works were wrought. Calvin notes the apparent contradiction that Matthew has many healed while Mark mentions only the deaf man, and answers that Mark chose one miracle done on the journey."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "But now, since those evangelists who have given us the account of the miracle of the seven loaves have also not failed to mention the other miracle of the five loaves, no difficulty can be felt by any one, and all can see that both works were really wrought.",
        "locator": "Book II, Chapter L, §105",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "There is a greater appearance of contradiction in another part of the narrative, where Matthew says that our Lord cured many who labored under various diseases, while Mark takes no notice of any but of one deaf man. But this difficulty need not detain us; for Mark selected for description a miracle which was performed during the journey,",
        "locator": "on Mark 7:31-37 (heading: Matthew 15:29-39; Mark 7:31-37, 8:1-10); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e080",
    "eventId": "e080",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's Magedan and Mark's Dalmanutha name the same place, and that Mark's omission of Jonah in the reply raises no difficulty, since the sign asked is clear. Calvin says Matthew mentions Jonah and Mark does not, but the meaning is the same."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Neither should any difficulty be felt in the fact that Mark does not say, as Matthew does, that in the answer which the Lord returned to those who sought after a sign, He referred to Jonah, but mentions simply that He replied in these terms: \"There shall no sign be given unto it.\" For we are given to understand what kind of sign they asked--namely, one from heaven.",
        "locator": "Book II, Chapter LI, §106",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "So Matthew at least says -- for Mark does not mention Jonah -- but the meaning is the same;",
        "locator": "on Matthew 16:4 (heading: Matthew 16:1-4; Mark 8:11-13; Luke 12:54-57); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e081",
    "eventId": "e081",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Matthew names the Sadducees where Mark names Herod, and Luke mentions only the Pharisees and explains the leaven as hypocrisy. He adds that Mark alone relates the healing of the blind man, which Christ performed gradually rather than at once."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Along with the Pharisees Matthew mentions the Sadducees Instead of the latter, Mark speaks of Herod Luke takes no notice of any but the Pharisees, (though it is not absolutely certain that it is the same discourse of Christ which Luke relates,) and explains the leaven to be hypocrisy",
        "locator": "on Matthew 16:6 (heading: Matthew 16:5-12; Mark 8:14-21; Luke 12:1); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      },
      {
        "source": "calvin",
        "text": "This miracle, which is omitted by the other two Evangelists, appears to have been related by Mark chiefly on account of this circumstance, that Christ restored sight to the blind man, not in an instant, as he was generally accustomed to do, but in a gradual manner.",
        "locator": "on Mark 8:22-26 (heading: Mark 8:22-26); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e082",
    "eventId": "e082",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Luke's mention of prayer with the disciples and Mark's mention of the way raise a difficulty only for one who has never prayed on the way, and that Mark and Luke follow Matthew's order. Calvin says Peter's confession is worded differently in each Gospel with the same meaning."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke's representation bears that the Lord put this question, as to whom men held Him to be, to His disciples at a time when He was alone praying, and when His disciples were also with Him; whereas Mark, on the other hand, tells us that the question was put by Him to the disciples when they were on the way. But this will be a difficulty only to the man who has never prayed on the way.",
        "locator": "Book II, Chapter LIII, §108",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark says only, Thou art the Christ. Luke says, Thou art the Christ of God But the meaning is the same;",
        "locator": "on Matthew 16:16 (heading: Matthew 16:13-19; Mark 8:27-29; Luke 9:18-20); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e083",
    "eventId": "e083",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke give these sayings in the same order as Matthew, with Luke saying nothing of Peter's opposition. Calvin says Luke adds \"daily\" to taking up the cross, and Mark gives \"for the gospel\" as the motive, a sense to be understood in Matthew too."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Mark and Luke add these passages in the same order. Only Luke says nothing about the opposition which Peter expressed to the passion of Christ.",
        "locator": "Book II, Chapter LIV, §110",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "for Mark expressly states this as the motive to believers in dying -- for my sake, and for the sake of the Gospel -- and in the words of Matthew the same thing must be understood.",
        "locator": "on Matthew 16:25 (heading: Matthew 16:20-28; Mark 8:30-38, 9:1; Luke 9:21-27); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e084",
    "eventId": "e084",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark keeps Matthew's order but does not say that the Son of Man will reward each according to works; Mark's saying about being ashamed may be taken in the same sense, and Luke varies the terms while expressing the same ideas."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "But he does not say of the Son of man, who was to come with His angels, that He is to reward every man according to his work.",
        "locator": "Book II, Chapter LV, §111",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "And this may be taken to bear the same sense as is expressed by Matthew, when he says, that \"He shall reward every man according to his work.\"",
        "locator": "Book II, Chapter LV, §111",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e085",
    "eventId": "e085",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording",
      "order"
    ],
    "summary": {
      "en": "Augustine says Matthew and Mark count the days between, Luke the days at both ends, so \"six\" and \"eight\" agree, and that Luke's note of the two leaving is not contradicted by the others. Calvin likewise says the difference in time need cause no uneasiness."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "they have regarded simply the intermediate days, and thus have used the expression, \"after six days.\" But Luke, reckoning in the extreme day at either end, that is to say, the first day and the last day, has made it \"after eight days,\" in accordance with that mode of speech in which the part is put for the whole.",
        "locator": "Book II, Chapter LVI, §113",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "The difference as to time ought not to give us uneasiness. Matthew and Mark reckon six entire days, which had elapsed between the events. Luke says that it happened about eight days afterwards, including both the day on which Christ spake these words, and the day on which he was transfigured. We see then that, under a diversity of expression, there is a perfect agreement as to the meaning.",
        "locator": "on Matthew 17:1 (heading: Matthew 17:1-8; Mark 9:2-8; Luke 9:28-36); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e086",
    "eventId": "e086",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark gives this in the same order with some diversity of expression but the same sense, without the remark that the disciples understood Jesus meant John the Baptist. Calvin points to Mark for the disciples' dispute over what rising from the dead meant."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This same passage is given also by Mark, who keeps also the same order; and although he exhibits some diversity of expression, he makes no departure from a truthful representation of the same sense.",
        "locator": "Book II, Chapter LVII, §115",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "That they imagined the resurrection to be something totally different from what Christ meant, is evident from what is stated by Mark, that they disputed with each other what was the meaning of that expression which he had used, To rise from the dead",
        "locator": "on Matthew 17:10 (heading: Matthew 17:9-13; Mark 9:9-13; Luke 9:36); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e087",
    "eventId": "e087",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis",
      "order"
    ],
    "summary": {
      "en": "Calvin says Mark is the fullest and is followed for order, and that Mark's circumstances show the rebuke was aimed at the scribes' malice, a reason Matthew and Luke do not give. Augustine says Mark and Luke record the incident in the same order as Matthew."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "As Mark is more full, and explains the circumstances very minutely, we shall follow the order of his narrative.",
        "locator": "on Mark 9:14-27 (heading: Matthew 17:14-18; Mark 9:14-27; Luke 9:37-43); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      },
      {
        "source": "calvin",
        "text": "But if we duly consider all the circumstances of the case, as they are related by Mark, there will be no difficulty in arriving at the conclusion, that the indignation of Christ was directed against the malice of the scribes, and that he did not intend to treat the ignorant and weak with such harshness.",
        "locator": "on Mark 9:14-27 (heading: Matthew 17:14-18; Mark 9:14-27; Luke 9:37-43); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e088",
    "eventId": "e088",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke record this passage in the same order as Matthew. Calvin says Mark shows Jesus going to Galilee to spend the intervening time in privacy, and that Mark records the disciples' failure to understand."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Mark and Luke record this passage in the same order.",
        "locator": "Book II, Chapter LIX, §117",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "It was shortly after the miracle had been performed that this discourse was delivered; for Mark says that he went from that place to Galilee, in order to spend there the intervening time in privacy;",
        "locator": "on Matthew 17:22 (heading: Matthew 17:22-23, 18:1-5; Mark 9:30-37; Luke 9:43-48); volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e090",
    "eventId": "e090",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark gives only portions of the long discourse in Matthew, in the same order, adding some matters Matthew omits, and that Luke records only the child set before the disciples. Calvin says Matthew passes over how the disciples were drawn out and summarises the reason for Christ's rebuke."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Of this somewhat lengthened discourse which was spoken by the Lord, Mark, instead of giving the whole, has presented only certain portions, in dealing with which he follows meantime the same order. He has also introduced some matters which Matthew does not mention.",
        "locator": "Book II, Chapter LXI, §119",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "There is nothing inconsistent with this in the account given by Matthew, who hastens to Christ's reply, and does not relate all the circumstances of the case, but passes over the commencement, and relates in a summary manner the reason why Christ rebuked the foolish ambition of his disciples for the highest rank.",
        "locator": "on Matthew 18:1 (heading: Matthew 17:22-23, 18:1-5; Mark 9:30-37; Luke 9:43-48), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e091",
    "eventId": "e091",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says Luke relates the incident of the man casting out demons in similar terms to Mark, omitting only Mark's clause about speaking evil, so no discrepancy arises. Calvin says Luke carries the occasion of the lost-sheep parable further back, to the Pharisees' murmuring."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke relates this in similar terms, with this exception, that he does not insert the clause, \"for there is no man which shall do a miracle in my name that can lightly speak evil of me.\" Consequently, there is nothing here to raise the question of any discrepancy between these two.",
        "locator": "Book IV, Chapter V, §6",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke carries the occasion of this parable still farther back, as having arisen from the murmurings of the Pharisees and scribes against our Lord, whom they saw conversing daily with sinners.",
        "locator": "on Matthew 18:12 (heading: Matthew 18:11-14; Luke 15:1-10), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e093",
    "eventId": "e093",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Luke inserts the incident after other matters without a note of time, and that Matthew and Luke reverse the order of the request and the command to follow, which does not affect the sense; Luke adds a third person. Calvin says Matthew presents two men and Luke three."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For the mere fact that Matthew has introduced first the words of the man who made the request regarding his father, and that he has put after that the saying of the Lord, \"Follow me,\" whereas Luke puts the Lord's command, \"Follow me,\" first, and the declaration of the petitioner second, is a matter of no consequence to the sense itself.",
        "locator": "Book II, Chapter XXIII, §54",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Two men are here presented to us by Matthew, and three by Luke, all of whom were prepared to become disciples of Christ, but who, having been prevented by a diversity of vices from following the right course, receive a corresponding variety of replies.",
        "locator": "on Matthew 8:19 (heading: MATTHEW 8:19-22; LUKE 9:57-62), volume 1",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom31/cache/calcom31.txt",
        "file": "data/sources/calvin/calcom31.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e095",
    "eventId": "e095",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Luke parts company with Matthew and Mark at the point where Jesus sets His face toward Jerusalem. Calvin says Luke alone relates this narrative and describes its usefulness."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke, on the other hand, first mentions what He said to those who were asking each other who should be the greatest, and next subjoins at once the passage concerning the man whom they had seen casting out devils, although he did not follow Him; then he parts company with the other two at the point where he tells us how He stedfastly set His face to go to Jerusalem;",
        "locator": "Book II, Chapter LXIII, §123",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke alone relates this narrative, which, however, is highly useful on many accounts.",
        "locator": "on Luke 9:51 (heading: Matthew 19:1-2; Mark 9:38-40, 10:1; Luke 9:49-56), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e122",
    "eventId": "e122",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark and Matthew keep the same order but report the exchange about Moses differently, and that both evangelists express the speakers' intention, so the difference in narration does not matter. Calvin says Mark gives the disciples' private question where Matthew leaves out that circumstance."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Wherefore, since the mind of the speakers, in the service of which the words ought to stand, has been exhibited by both evangelists, it is no matter how the modes of narration adopted by the two may differ, provided neither of them fails to give a correct representation of the subject itself.",
        "locator": "Book II, Chapter LXII, §121",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark relates that this was spoken to the disciples apart, when they had come into the house; but Matthew, leaving out this circumstance, gives it as a part of the discourse, as the Evangelists frequently leave out some intermediate occurrence, because they reckon it enough to sum up the leading points. There is therefore no difference, except that the one explains the matter more distinctly than the other.",
        "locator": "on Matthew 19:9 (heading: Matthew 19:3-9; Mark 10:2-12), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e123",
    "eventId": "e123",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark follows the same order as Matthew, and Luke also brings in the children just before the rich man. Calvin says Mark and Luke add that no one enters the kingdom of heaven unless he resembles a child."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For in the passage referred to in Luke, that writer does not fail to bring in the story of the little children, just as the other two do immediately before the mention of the rich man.",
        "locator": "Book II, Chapter LXIII, §123",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Accordingly, it is added by Mark and Luke, that no man can enter into the kingdom of heaven unless he be made to resemble a child.",
        "locator": "on Matthew 19:14 (heading: Matthew 19:13-15; Mark 10:13-16; Luke 18:15-17), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e124",
    "eventId": "e124",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says the accounts of the rich man seem to differ, Matthew having \"Why askest thou me about the good?\" and the others \"Why callest thou me good?\", and proposes that both were spoken. Calvin says Mark limits the saying about riches to those who trust in them."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "With regard, then, to the accounts which are given us of this rich person, who asks what good thing he should do in order to obtain eternal life, there may appear to be some discrepancy between them, because the words were, according to Matthew, \"Why askest thou me about the good?\" while according to the others they were, \"Why callest thou me good?\"",
        "locator": "Book II, Chapter LXIII, §123",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "In Mark, indeed, he mitigates the harshness of his expression, by restricting it to those only who place confidence in riches",
        "locator": "on Matthew 19:23 (heading: Matthew 19:23-26; Mark 10:23-27; Luke 18:24-27), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e125",
    "eventId": "e125",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark keeps Matthew's order but has the sons of Zebedee make the request themselves, while Matthew says their mother presented it. Calvin says Matthew and Mark differ somewhat in words yet agree in substance, and explains why the request is attributed to both."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Here again Mark keeps the same order as Matthew, only he represents the sons of Zebedee to have made the request themselves; while Matthew has stated that it was preferred on their behalf not by their own personal application, but by their mother, as she had laid what was their wish before the Lord. Hence Mark has briefly intimated what was said on that occasion as spoken by them, rather than by her [in their name].",
        "locator": "Book II, Chapter LXIV, §124",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Though Matthew and Mark differ somewhat in the words, yet they agree as to the substance of the matter. Matthew says that the wife of Zebedee came, and asked for her sons that they might hold the highest places in the kingdom of Christ. Mark represents themselves as making the request.",
        "locator": "on Matthew 20:20 (heading: Matthew 20:20-23; Mark 10:35-40), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e126",
    "eventId": "e126",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Mark mentions only one blind man, whose name is given because of his notable misfortune, and that Luke is understood to describe a similar miracle near Jericho. Calvin says one evangelist often passes over what another states more clearly, so the differences are no contradiction."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "And this is also the reason, then, why Mark has chosen to mention only the one whose restoration to sight acquired for the miracle a fame as widespread as was the notoriety which the man's misfortune itself had gained.",
        "locator": "Book II, Chapter LXV, §125",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "But as we know that it frequently occurs in the Evangelists, that in the same narrative one passes by what is mentioned by the others, and, on the other hand, states more clearly what they have omitted, it ought not to be looked upon as strange or unusual in the present passage.",
        "locator": "on Matthew 20:29 (heading: Matthew 20:29-34; Mark 10:46-52; Luke 18:35-43), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e129",
    "eventId": "e129",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Matthew mentions both ass and colt while the others mention only one, which is no real antagonism, and that John alludes to the colt and cites the prophet Matthew uses. Calvin says the words of Mark add the acclamation of the kingdom of David."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "In fine, where it is possible to suppose both objects to have been included in the occurrence, there is no real antagonism, although the one writer may specify only the one thing, and another only the other.",
        "locator": "Book II, Chapter LXVI, §127",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "This may be more certainly inferred from the words of MARK, where another exclamation is added, Blessed be the kingdom of our father David, which cometh in the name of the Lord;",
        "locator": "on Matthew 21:9 (heading: Matthew 21:1-9; Mark 11:1-10; Luke 19:29-38), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e130",
    "eventId": "e130",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark does not follow Matthew's order, omitting the temple cleansing on the first day and placing it after the cursing of the fig tree. Calvin says Mark appears to differ from Matthew and Luke on the driving out of the traders, and explains how he reconciles them."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "He does not, however, follow the same order in his narrative. For first of all, the fact which is related by Matthew, namely, that Jesus went into the temple, and cast out those who sold and bought there, is not mentioned at that point by Mark.",
        "locator": "Book II, Chapter LXVIII, §131",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "for while both of them declare that Christ, as soon as he entered into the city and temple, drove out those who sold and bought, Mark simply says that he looked around on all things, but has thrown back the driving of them out till another day.",
        "locator": "introductory comment before Matthew 21:10 (heading: MATTHEW 21:10-22; MARK 11:11-24; LUKE 19:39-48), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e132",
    "eventId": "e132",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark records under the second day what Matthew places differently, each omitting matters the other gives. Calvin says Mark shows the tree was seen withered only next day, and attributes to Peter what Matthew attributes to all the disciples."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "From this we are to understand that Mark, on his side, has recorded in connection with the second day what he had omitted to notice as occurring really on the first,--namely, the incident of the expulsion of the sellers and buyers from the temple.",
        "locator": "Book II, Chapter LXVIII, §131",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "It appears more clearly from Mark, that the fig-tree did not instantly wither, or, at least, that it was not observed by his disciples, until they saw it next day stripped of leaves.",
        "locator": "on Matthew 21:19 (heading: MATTHEW 21:10-22; MARK 11:11-24; LUKE 19:39-48), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e133",
    "eventId": "e133",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark gives the tenants' verdict as spoken by the Lord himself where Matthew has the hearers speak, and that the two-sons and wedding-banquet parables are only in Matthew. Calvin says Luke's audience (the people) differs from Matthew's, and the solution is easy."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For Mark does not record these last words as if they constituted the reply returned by the men; but he introduces them as if they were really spoken by the Lord immediately after the question which was put by Him, so that in a certain way He answered Himself.",
        "locator": "Book II, Chapter LXX, §134",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "The words of Luke are somewhat different; for he says that Christ spoke to the people, while here the discourse is addressed to the priests and scribes. But the solution is easy; for, though Christ spoke against them, he exposed their baseness in the presence of all the people.",
        "locator": "on Matthew 21:33 (heading: MATTHEW 21:33-46; MARK 12:1-12; LUKE 20:9-19), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e134",
    "eventId": "e134",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke give a similar account of the reply about tribute to Caesar and do not differ from Matthew in the order of the matter."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Mark and Luke give a similar account of these two replies made by the Lord,--namely, the one on the subject of the coin, which was prompted by the question as to the duty of giving tribute to Cæsar; and the other on the subject of the resurrection, which was suggested by the case of the woman who had married the seven brothers in succession. Neither do these two evangelists differ in the matter of the order.",
        "locator": "Book II, Chapter LXXII, §140",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e135",
    "eventId": "e135",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke pass over the wedding parable that only Matthew gives and rejoin him with the Caesar and seven-brothers passages in the same order. Calvin says Luke expresses more clearly how the risen are like the angels."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "these two, Mark and Luke, pass over the parable of the guests who were invited to the wedding (which only Matthew has introduced), and thereafter they join company again with the first evangelist",
        "locator": "Book II, Chapter LXXII, §140",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke expresses more clearly the nature of the resemblance, that they can no longer die, and therefore there will be no propagation of their species, as on earth.",
        "locator": "on Matthew 22:30 (heading: MATTHEW 22:23-33; MARK 12:18-27; LUKE 20:27-40), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e136",
    "eventId": "e136",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark records the lawyer's question in the same order as Matthew, and that Matthew's statement that the man tempted Jesus raises no difficulty, since Mark adds the later commendation. Calvin says Mark inserts the preface that the Lord alone is God."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For it is quite possible that, although the man approached Him with the view of tempting Him, he may have been set right by the Lord's response.",
        "locator": "Book II, Chapter LXXIII, §141",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "According to Mark, the preface is inserted, that Jehovah alone is the God of Israel; by which words God supports the authority of his law in two ways.",
        "locator": "on Matthew 22:37 (heading: MATTHEW 22:34-40; MARK 12:28-34; LUKE 10:25-37), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e137",
    "eventId": "e137",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says Matthew has a direct question and the Pharisees' answer where Mark and Luke have only the Lord's words, and that the sense is unaffected because those evangelists record what the Lord said after the reply. Calvin says Mark and Luke state more clearly why the question was asked."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "For we ought to take this view of the matter, namely, that these two evangelists have introduced the sentiments which were expressed by the Lord Himself after the reply made by those parties,",
        "locator": "Book II, Chapter LXXIV, §143",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark and Luke express more clearly the reason why Christ put this question. It was because there prevailed among the scribes an erroneous opinion, that the promised Redeemer would be one of David's sons and successors, who would bring along with him nothing more elevated than human nature.",
        "locator": "on Matthew 22:42 (heading: MATTHEW 22:41-46; MARK 12:35-37; LUKE 20:41-44), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e138",
    "eventId": "e138",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Luke mentions a similar discourse against the Pharisees but reports it at a Pharisee's feast, a different setting from Matthew. Calvin says Luke appears to limit the address to the disciples while it was probably spoken to the whole crowd, as Matthew shows."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke also mentions a similar discourse which was spoken by the Lord in opposition to the Pharisees and the scribes and the doctors of the law, but reports it as delivered in the house of a certain Pharisee, who had invited Him to a feast.",
        "locator": "Book II, Chapter LXXV, §144",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Now, though Luke appears to restrict it to the disciples, yet it is probable that the discourse was addressed indiscriminately to the whole multitude; which appears more clearly from Matthew, and, indeed, the subject itself required that Christ should have his eye on all without exception.",
        "locator": "on Matthew 23:1 (heading: MATTHEW 23:1-12; MARK 12:38-39; LUKE 11:43, 45-46; 20:45-46), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e139",
    "eventId": "e139",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke both place the widow with the two mites after the warning about the Pharisees and before the prophecy of the temple's overthrow."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Then after this paragraph, which has been handled briefly by Mark, and treated with great fulness by Matthew, Mark, as I have said, introduces the passage about the widow who was at once so extremely poor, and yet abounded so remarkably.",
        "locator": "Book II, Chapter LXXVI, §146",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "Thereafter he proceeds, as Mark does, to tell the story of the widow who cast the two mites into the treasury.",
        "locator": "Book II, Chapter LXXVI, §146",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e140",
    "eventId": "e140",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says all three evangelists give the discourse in the same order, each adding matters of his own without inconsistency. Calvin says Luke relates the parable of the watching householder at a different place from Matthew, gathering various discourses in his twelfth chapter."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Here, as elsewhere, each of these writers gives some matters which are peculiar to himself, in which, nevertheless, we have not to apprehend any suspicion of inconsistency.",
        "locator": "Book II, Chapter LXXVII, §147",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke relates this discourse of Christ at a different place from Matthew; and we need not wonder at this, for in the twelfth chapter, where (as we have formerly explained) he collects out of various discourses a summary of doctrine, he inserts also this parable.",
        "locator": "on Matthew 24:43 (heading: MATTHEW 24:43-51; MARK 13:34-37; LUKE 12:35-50), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e141",
    "eventId": "e141",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Mark and Luke attest the same prediction in thorough harmony of order, but do not present the sentence as spoken by the Lord Himself; Mark and Luke give it as their own statement."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This is attested in like manner by the other two,--namely, Mark and Luke,--and that, too, with a thorough harmony on the subject of the order of narration.",
        "locator": "Book II, Chapter LXXVIII, §152",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "They do not, however, introduce the sentence as one spoken by the Lord Himself. They make no statement to that effect.",
        "locator": "Book II, Chapter LXXVIII, §152",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e142",
    "eventId": "e142",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Matthew and Mark report the head being anointed and John the feet, which involves no contradiction, and that the evangelists differ on who objected, with Judas named in John. Calvin says John names the woman and Matthew and Mark name the host, a slight diversity easily resolved."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Now the further fact that Matthew and Mark tell us that it was the Lord's head on which the ointment was poured, while John says it was His feet, can be shown to involve no contradiction, if we apply the principle which we have already expounded in dealing with the scene of the feeding of the multitudes with the five loaves.",
        "locator": "Book II, Chapter LXXIX, §155",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "John 12:3 expresses the name of the woman who anointed Christ, which is omitted by the other two Evangelists; but he does not mention the person who received Christ as a guest, while Matthew 26:6 and Mark 14:3 expressly state that he was then at supper in the house of Simon the leper.",
        "locator": "on Matthew 26:6 (heading: MATTHEW 26:1-13; MARK 14:1-9; LUKE 22:1-2), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e143",
    "eventId": "e143",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says nothing in this section contradicts the versions of Mark and Luke, who record the same passage similarly. Calvin says Luke expressly states that Satan entered Judas, which Matthew and Mark do not say."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Nothing in this section can be supposed to stand in any contradiction with the versions of Mark and Luke, who record this same passage in a similar manner.",
        "locator": "Book II, Chapter LXXX, §157",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "With good reason, therefore, does Luke expressly say that Satan entered into him; not that the Spirit of God formerly directed him, for he would not have been addicted to theft and robbery, if he had not been the slave of Satan.",
        "locator": "on Matthew 26:14 (heading: MATTHEW 26:14-20; MARK 14:10-17; LUKE 22:3-14), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e144",
    "eventId": "e144",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Matthew's phrase \"to such a man\" is his own brief explanation of the person Mark and Luke call the master of the house, and that Mark's pitcher and Luke's vessel preserve the same meaning."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "And Matthew has expressed this by simply bringing in the phrase, \"to such a man,\" as a brief explanation introduced by himself with the view of succinctly giving us to understand who the person referred to was.",
        "locator": "Book II, Chapter LXXX, §157",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "the simple explanation is, that the one has used a word indicative of the kind of vessel, and the other a term indicative of its capacity, while both evangelists have nevertheless preserved the real meaning actually intended.",
        "locator": "Book II, Chapter LXXX, §157",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e145",
    "eventId": "e145",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Luke gives a saying of the same tenor as Matthew and Mark on Gentile rulers in a different connection, and the order shows it was spoken a second time. Calvin says Luke refers the dispute to another time, gathering discourses without regard to order."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "and the order itself indicates that the same sentiment was expressed by the Lord on a second occasion.",
        "locator": "Book II, Chapter LXIV, §124",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke appears to refer this dispute to a different time. But any one who shall carefully examine that twenty-second chapter will plainly see that discourses delivered at different times are there brought together, without any regard to order.",
        "locator": "on Matthew 20:24 (heading: Matthew 20:24-28; Mark 10:41-45; Luke 22:24-27), volume 2",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom32/cache/calcom32.txt",
        "file": "data/sources/calvin/calcom32.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e147",
    "eventId": "e147",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Calvin says Luke's placing of the saying about the betrayer's hand after the supper gives no certain order of time, since the Evangelists often disregarded it. Augustine places Luke's saying after the cup and sets John's account of the morsel after it."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "And though Luke adds this saying of Christ after the supper was finished, we cannot obtain from it any certainty as to the order of time, which, we know, was often disregarded by the Evangelists.",
        "locator": "on Matthew 26:21 (heading: MATTHEW 26:21-25; MARK 14:18-21; LUKE 22:15-16, 21-23), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "But after He had handed the cup to them, [we find that] He spoke again concerning His betrayer, in terms which Luke recounts, when he says, \"But, behold, the hand of him that betrayeth me is with me on the table. And truly the Son of man goeth as it was determined: but woe unto that man by whom He shall be betrayed.\"",
        "locator": "Book III, Chapter I, §3",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e148",
    "eventId": "e148",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "emphasis",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Matthew and Mark extend the warning to all the disciples while Luke has it spoken to Peter alone, and suggests Christ spoke to all through one man. Augustine says only Mark gives the cock crowing twice, with no real conflict among the accounts."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "What Matthew and Mark extend to all the disciples alike is related by Luke as having been spoken to Peter only. But though the statement was equally addressed to all, yet it is probable that Christ spoke to them in the person of one man, who was to be admonished more than all the rest, and who needed extraordinary consolation, that, after having denied Christ, he might not be altogether overwhelmed with despair.",
        "locator": "on Matthew 26:31 (heading: MATTHEW 26:31-35; MARK 14:27-31; LUKE 22:31-34), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "Thus it appears that all of them tell us how the Lord foretold that Peter would deny Him before the cock crew, but that they do not all mention how often the cock was to crow, and that Mark is the only one who has presented a more explicit notice of this incident in the narrative.",
        "locator": "Book III, Chapter II, §7",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e149",
    "eventId": "e149",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Luke mentions the cup twice, the earlier mention coming by anticipation, so the passages together match the other accounts. Calvin asks whether Luke repeats the cup or Christ tasted it first, and finds the second probable."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "As Luke mentions that the cup was twice presented by Christ, we must inquire, in the first place, if it be a repetition, (as the Evangelists are wont frequently to say the same thing twice,) or if Christ, after having tasted the cup, repeated the same thing a second time.",
        "locator": "on Luke 22:17 (heading: MATTHEW 26:26-30; MARK 14:22-26; LUKE 22:17-20), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "It is true that Luke has made mention of the cup twice over: first before He gave the bread; and, secondly, after the bread has been given. But the fact is, that what is stated in that earlier connection has been introduced, according to this writer's habit, by anticipation",
        "locator": "Book III, Chapter I, §2",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e153",
    "eventId": "e153",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Augustine says Luke omits how many times Jesus prayed but alone records the angel and the bloody sweat, without opposing the others. Calvin says Luke does not state three prayers, since the Evangelists sometimes leave out circumstances and give only the substance."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Luke, on the other hand, has omitted to mention the number of times that He prayed. He has told us, however, a fact which is not recorded by the others--namely, that when He prayed He was strengthened by an angel, and that, as He prayed more earnestly, He had a bloody sweat, with drops falling down to the ground.",
        "locator": "Book III, Chapter IV, §12",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke does not expressly relate that he prayed three several times, but only says that, when he was pressed with anguish, he prayed with greater copiousness and earnestness, as if he had continued to pray without any intermission. But we know that the Evangelists sometimes leave out circumstances, and only glance rapidly at the substance of what took place.",
        "locator": "on Matthew 26:42 (heading: MATTHEW 26:36-44; MARK 14:32-40; LUKE 22:39-46), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e154",
    "eventId": "e154",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording",
      "order"
    ],
    "summary": {
      "en": "Augustine says Luke and John give the right ear, and John names Peter as the striker and Malchus as the servant. Calvin says the Evangelists do not name Peter but John does, and that Luke implies others joined in, since Christ speaks to all."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "which, as we are informed by Luke and John, was his \"right ear.\" Moreover, we gather also from John that the person who smote the servant was Peter, and that the name of the man whom he thus struck was Malchus.",
        "locator": "Book III, Chapter V, §16",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Peter's name is not mentioned here by the Evangelists; but John (18:10) assures us--and from what occurs shortly afterwards in the narrative it is evident -- that it was Peter who is here described, though the name is suppressed. Yet Luke enables us easily to infer that there were others also who took part in the same outrage; for Christ does not speak to one person only, but says to all alike, Permit [217] it to be thus far.",
        "locator": "on Matthew 26:51 (heading: MATTHEW 26:51-56; MARK 14:47-52; LUKE 22:49-53), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e156",
    "eventId": "e156",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says the Evangelists do not give the same order: Matthew and Mark relate the insults then Peter's temptation, Luke the reverse, and John interleaves them. Calvin says Luke follows a different order and promises to reconcile the differences."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "the several evangelists do not present the same order in the recital of the circumstances. For Matthew and Mark first narrate the injuries offered to the Lord, and then this temptation of Peter. Luke, again, first describes Peter's temptation, and only after that the reproaches borne by the Lord;",
        "locator": "Book III, Chapter VI, §21",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Luke follows a different order from Matthew and Mark in the narrative; but when we come to the proper place, we will endeavor to reconcile the points in which they differ.",
        "locator": "on Luke 22:54 (heading: MATTHEW 26:57-61; MARK 14:53-59; LUKE 22:54), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e157",
    "eventId": "e157",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Mark alone has the cock crowing twice, which does not conflict with the others, since the cock-crowing includes many crowings. Augustine says Mark intimates that the first cock crew after the first denial, a fact Matthew does not specify."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "But this difficulty is easily obviated; for Mark says nothing that is inconsistent with the narrative of the other Evangelists, but explains more fully what they pass by in silence. Indeed, I have no doubt that, when Christ said to Peter, before the cock crow, he meant the cock-crowing, [238] which includes many crowings;",
        "locator": "on Mark 14:72 (heading: MATTHEW 26:69-75; MARK 14:66-72; LUKE 22:55-62), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "But we are also given to understand that after he had gone outside, and when he had now denied the Lord once, the first cock crew,--a fact which Matthew does not specify, but which is intimated by Mark.",
        "locator": "Book III, Chapter VI, §22",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e158",
    "eventId": "e158",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Luke, after Peter's denial, recapitulates what Jesus endured and places the council at daybreak, similar to Matthew and Mark with added material. Calvin says Luke's morning assembly refers to the last act, when they pronounced sentence at daylight."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "And we gather that these things took place when the day was now breaking, because Luke's expression is, \"And as soon as it was day.\" Thus Luke's narrative is similar to those of the others, although he also introduces something which these others have left unnoticed.",
        "locator": "Book III, Chapter VII, §27",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "What Luke formerly stated, (22:66,) that they assembled in the morning, ought not to be explained as referring to the very beginning, but to the last act, which is immediately added: as if he had said, that as soon as it was day, our Lord having acknowledged that he was the Son of God, they pronounced their sentence of his death.",
        "locator": "on Matthew 27:1 (heading: MATTHEW 27:1-10; MARK 15:1; LUKE 23:1), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e160",
    "eventId": "e160",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "emphasis"
    ],
    "summary": {
      "en": "Augustine says Luke alone gives the terms of the accusation, which Matthew and Mark mention only as a fact, and that Luke's different order leaves the truth unaffected. Calvin says the three Evangelists record Christ's answer about His kingdom ambiguously, while John shows an open acknowledgment."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "The previous two evangelists have not recorded these words, although they do mention the fact that these parties accused Him. Luke is thus the one who has specified the terms of the false accusations which were brought against Him.",
        "locator": "Book III, Chapter VIII, §34",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "According to the three Evangelists, the answer of Christ is ambiguous; but we learn from John (18:36) that Christ made an open acknowledgment of the fact which was alleged against him; but, at the same time, that he vindicated himself from all criminality by denying that he was an earthly king.",
        "locator": "on Matthew 27:11 (heading: MATTHEW 27:11-14; MARK 15:2-5; LUKE 23:2-12), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e162",
    "eventId": "e162",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Calvin says the three Evangelists do not mention what John relates, that Pilate ascended the judgment-seat, and that, as John shows, Christ was beaten with rods while Pilate was trying to save his life."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Our three Evangelists do not mention what is related by John, (15:13,) that Pilate ascended the judgment-seat to pronounce sentence from it; for they only state that the clamor of the people and the confused tumult prevailed on him basely to deliver up Christ to death.",
        "locator": "on Matthew 27:26 (heading: MATTHEW 27:24-32; MARK 15:15-21; LUKE 23:24-32), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "calvin",
        "text": "But though our three Evangelists pass by this circumstance, yet it is evident from the Evangelist John, (14:1,) that Christ was beaten with rods, while Pilate was still laboring to save his life, in order that so appalling a spectacle might appease the rage of the people.",
        "locator": "on Luke 23:16 (heading: MATTHEW 27:15-23; MARK 15:6-14; LUKE 23:13-23), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e163",
    "eventId": "e163",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "order"
    ],
    "summary": {
      "en": "Augustine says Matthew's scarlet robe and Mark's purple can be reconciled, and that Matthew and Mark relate the mockery by recapitulation, since John shows it took place while Jesus was still with Pilate. Calvin says the colours differ but need not trouble the reader."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "The explanation may be that the said scarlet robe was employed instead of the royal purple by these scoffers. There is also a certain red-coloured purple which resembles scarlet very closely.",
        "locator": "Book III, Chapter IX, §36",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Mark uses the word purple instead of scarlet; but though these are different colors, we need not trouble ourselves much about that matter. That Christ was clothed with a costly garment is not probable; and hence we infer that it was not purple, but something that bore a resemblance to it, as a painter counterfeits truth by his likenesses.",
        "locator": "on Matthew 27:28 (heading: MATTHEW 27:24-32; MARK 15:15-21; LUKE 23:24-32), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e164",
    "eventId": "e164",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine reconciles John's statement that Jesus bore His own cross with the others' mention of Simon: Jesus carried it first, and Simon was pressed into service on the way. He takes Matthew's gall and Mark's myrrh as the same bitterness in the wine."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "From all this we understand that Jesus was carrying the cross Himself as He went forth into the place mentioned. But on the way the said Simon, who is named by the other three evangelists, was pressed into the service, and got the cross to carry for the rest of the course until the spot was reached.",
        "locator": "Book III, Chapter X, §37",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "augustine",
        "text": "Here we may understand Matthew to have conveyed the same sense as Mark, when he speaks of the wine being \"mingled with gall.\" For the gall is mentioned with a view to express the bitterness of the potion.",
        "locator": "Book III, Chapter XI, §38",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e165",
    "eventId": "e165",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Mark's third hour appears at odds with John's sixth hour, and resolves it by the ancient division of the day into four parts. He adds that Matthew and Mark, by synecdoche, ascribe to both robbers what only one did, as Luke shows."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Mark 15:25 And it was the third hour. This appears not to agree well with the testimony of the Evangelist John; for he relates that Christ was condemned about the sixth hour, (14:14.) But if we consider--what is evident from other passages--that the day was divided into four parts, and that each of the parts took its name from the first hour of its commencement, the solution will not be difficult.",
        "locator": "on Mark 15:25 (heading: MATTHEW 27:33-38; MARK 15:22-28; LUKE 23:33-34, 38), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "calvin",
        "text": "Matthew and Mark, by synecdoche, attribute to the robbers what was done only by one of them, as is evident from Luke",
        "locator": "on Matthew 27:44 (heading: MATTHEW 27:39-44; MARK 15:29-32; LUKE 23:35-37, 39-42), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e166",
    "eventId": "e166",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "order",
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Augustine says Luke adds that the sun was darkened and gives the veil's tearing earlier, joining miracle to miracle. Calvin says Luke inverts the order of the veil and the eclipse, and records the second cry, which Matthew and Mark leave out."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "He does not introduce it, however, in the same order. For, with the intention of attaching miracle to miracle, he has told us first how \"the sun was darkened,\" and then has deemed it right to subjoin the said sentence in immediate succession, namely, \"And the veil of the temple was rent in the midst.\"",
        "locator": "Book III, Chapter XIX, §56",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "When Luke blends the rending of the veil with the eclipse of the sun, he inverts the order; for the Evangelists, as we have frequently seen, are not careful to mark every hour with exactness.",
        "locator": "on Matthew 27:51 (heading: MATTHEW 27:45-56; MARK 15:33-41; LUKE 23:44-49), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e167",
    "eventId": "e167",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail",
      "emphasis"
    ],
    "summary": {
      "en": "Calvin says Luke's \"righteous man\" from the centurion carries the same meaning as \"Son of God\" in the other two Evangelists. Augustine finds no discrepancy in the lists of women, noting some are named in both lists and others in only one."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "When Luke represents him as saying no more than certainly this was a righteous man, the meaning is the same as if he had plainly said that he was the Son of God, as it is expressed by the other two Evangelists.",
        "locator": "on Matthew 27:54 (heading: MATTHEW 27:45-56; MARK 15:33-41; LUKE 23:44-49), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "I see nothing which can be supposed to constitute a discrepancy between these writers here. For in what way can the truth be affected by the fact that some of these women are named in both lists, while others are referred to only in the one?",
        "locator": "Book III, Chapter XXI, §58",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e168",
    "eventId": "e168",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Calvin says the three Evangelists name Joseph alone while John adds Nicodemus, and that they pass over the spices John mentions. Augustine finds no lack of harmony among the three, and adds that John tells of Nicodemus attending the burial as well."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "And though John does not mention Joseph only, but joins Nicodemus as his companion, (19:39;) yet as he alone undertook the business at first, and as Nicodemus did no more than follow and join him, the three: Evangelists satisfied themselves with relating in a brief narrative what was done by Joseph alone.",
        "locator": "on Matthew 27:57 (heading: MATTHEW 27:57-61; MARK 15:42-47; LUKE 23:50-56), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "So far as these three narratives are concerned, no allegation of a want of harmony can possibly be raised. John, however, tells us that the burial of the Lord was attended to not only by Joseph, but also by Nicodemus.",
        "locator": "Book III, Chapter XXIII, §60",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e169",
    "eventId": "e169",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail"
    ],
    "summary": {
      "en": "Augustine says the account of the chief priests and the guard is given only by Matthew, and nothing in the others appears contrary. Calvin says Matthew and Mark relate only that the women saw where the body was laid, while Luke states their return to prepare spices."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "This narrative is given only by Matthew. Nothing, however, is stated by any of the others which can have the appearance of contrariety.",
        "locator": "Book III, Chapter XXIV, §62",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "Matthew and Mark relate only that the women looked at what was done, and marked the place where the body was laid. But Luke states, at the same time, their resolution, which was, that they returned to the city, and prepared spices and ointments, that two days afterwards they might render due honor to the burial.",
        "locator": "on Matthew 27:61 (heading: MATTHEW 27:57-61; MARK 15:42-47; LUKE 23:50-56), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e170",
    "eventId": "e170",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Matthew mentions only the two Marys coming to see the tomb, Mark adds Salome and the spices, and Luke implies many women, since the sacred writers, speaking of a great number, name only a few."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "So far as regards the narrative, Matthew says only that the two Marys came to see the sepulcher; Mark adds a third, Salome, and says that they bought spices to anoint the body; and from Luke we infer, that not two or three only, but many women came. But we know that it is customary with the sacred writers, when speaking of a great number, to name but a few of them.",
        "locator": "on Matthew 28:1 (heading: MATTHEW 28:1-7; MARK 16:1-7; LUKE 24:1-8), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e172",
    "eventId": "e172",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Matthew and Mark mention one angel while John and Luke speak of two, a part being taken for the whole. Augustine proposes that Matthew speaks of the angel outside upon the stone and Mark of the one the women saw inside."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "There is also this difference, that Matthew and Mark mention but one angel, while John and Luke speak of two. But this apparent contradiction also is easily removed; for we know how frequently in Scripture instances occur of that figure of speech by which a part is taken for the whole.",
        "locator": "on Matthew 28:2 (heading: MATTHEW 28:1-7; MARK 16:1-7; LUKE 24:1-8), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "But the explanation may be, that Matthew has simply said nothing about the angel whom they saw when they entered into the sepulchre, and that Mark has said nothing about the one whom they saw sitting outside upon the stone.",
        "locator": "Book III, Chapter XXIV, §63",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e173",
    "eventId": "e173",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Calvin says the three Evangelists pass by what John relates of Mary Magdalene's first return to the city before she had seen the angels, and mention only the second return, when she and the other women told the disciples. Augustine arranges all the accounts into one connected narrative."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "The three Evangelists pass by what John relates about Mary Magdalene, (20:2,) that she returned into the city before she had seen the angels, and complained with tears that the body of Christ had been taken away. Here they mention only the second return to the city, when she, and other women who accompanied her, told the disciples that Christ was risen",
        "locator": "on Matthew 28:8 (heading: MATTHEW 28:8-10; MARK 16:8-11; LUKE 24:9-12), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "This being the case, therefore, let us, so far as the Lord may help us, take all these incidents, which took place about the time of the Lord's resurrection, as they are brought before us in the statements of all the evangelists together, and let us arrange them in one connected narrative, which will exhibit them precisely as they may have actually occurred.",
        "locator": "Book III, Chapter XXIV, §69",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e174",
    "eventId": "e174",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order"
    ],
    "summary": {
      "en": "Calvin says Mark's statement that Christ appeared first to Mary Magdalene, with Luke silent on it, is not strange since the Evangelists often omit things. He also reconciles Matthew's women holding Christ's feet with John's command not to touch."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "But in what follows there is greater appearance of contradiction; for Mark does not say that Christ met them, but only that he appeared first to Mary Magdalene, while Luke says nothing whatever of this appearance. But this omission ought not to appear strange to us, since it is far from being unusual with the Evangelists.",
        "locator": "on Matthew 28:8 (heading: MATTHEW 28:8-10; MARK 16:8-11; LUKE 24:9-12), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "calvin",
        "text": "This appears not to agree with the words of John, (20:17,) where he declares that Mary was forbidden to touch Christ. But it is easy to reconcile them.",
        "locator": "on Matthew 28:9 (heading: MATTHEW 28:8-10; MARK 16:8-11; LUKE 24:9-12), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e177",
    "eventId": "e177",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "wording",
      "detail"
    ],
    "summary": {
      "en": "Augustine says Mark's 'another form' and Luke's 'eyes were holden' refer to the same thing. Calvin says Mark's statement that the eleven did not believe the two can be reconciled with Luke, where the eleven already said the Lord had risen."
    },
    "quotes": [
      {
        "source": "augustine",
        "text": "Again, if Mark tells us that the Lord appeared to these persons in another form, Luke refers to the same when he says that their eyes, were holden, that they should not know Him.",
        "locator": "Book III, Chapter XXV, §72",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      },
      {
        "source": "calvin",
        "text": "But this appears to disagree with the words of Mark, who says, that the eleven did not even believe those two persons; for how could it be that those who were already certain now rejected additional witnesses, and remained in their former hesitation?",
        "locator": "on Luke 24:34 (heading: MARK 16:13,14; LUKE 24:31-40), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e179",
    "eventId": "e179",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "wording"
    ],
    "summary": {
      "en": "Calvin says Mark and Luke have the eleven assembled while John records Thomas absent, and takes the eleven as a name for the apostles though one was away. Augustine raises the same question about Mark's eleven and suggests the same group designation."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Still there arises here another question, since Mark and Luke relate that the eleven were assembled, when Christ appeared to them; and John says that Thomas was then absent, (20:24.) But there is no absurdity in saying that the number -- the eleven -- is here put for the apostles themselves, though one of their company was absent.",
        "locator": "on Luke 24:36 (heading: MARK 16:13,14; LUKE 24:31-40), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "But it may be the case, perhaps, that he chose to style them the eleven, although one of the company was absent, because the same apostolic society was designated by this number at the time previous to the election of Matthias in the place of Judas.",
        "locator": "Book III, Chapter XXV, §76",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e182",
    "eventId": "e182",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail",
      "order",
      "emphasis"
    ],
    "summary": {
      "en": "Calvin says Matthew, passing by what the other Evangelists record, mentions only the place where the eleven were appointed to the apostolic office. Augustine says Matthew's mountain appearance cannot be the day of the resurrection, since Luke and John place the disciples in Jerusalem then."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "Matthew, passing by those occurrences which we have taken out of the other three Evangelists, mentions only in what place the eleven disciples were appointed to the apostolic office.",
        "locator": "on Matthew 28:16 (heading: MATTHEW 28:16-20; MARK 16:15-18), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "That it was not on the day of His resurrection is manifest. For Luke and John agree in telling us most plainly that He was seen in Jerusalem that very day, when the night was coming on; while Mark is not so clear on the subject.",
        "locator": "Book III, Chapter XXV, §81",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  },
  {
    "id": "note:e185",
    "eventId": "e185",
    "draft": true,
    "status": "needs-review",
    "differenceTypes": [
      "detail"
    ],
    "summary": {
      "en": "Calvin says Matthew says nothing about the ascension, and Mark omits the place and manner, which Luke describes, naming Bethany. Augustine says Luke omits the forty days and silently joins the closing day to the first day of the resurrection."
    },
    "quotes": [
      {
        "source": "calvin",
        "text": "The Evangelist Matthew, having extolled in magnificent language the reign of Christ over the whole world, says nothing about his ascension to heaven. Mark, too, takes no notice of the place and the manner, both of which are described by Luke;",
        "locator": "on Mark 16:19 (heading: MARK 16:19-20; LUKE 24:50-53), volume 3",
        "edition": "Calvin Translation Society, Edinburgh; CCEL plain-text edition",
        "url": "https://ccel.org/ccel/calvin/calcom33/cache/calcom33.txt",
        "file": "data/sources/calvin/calcom33.txt"
      },
      {
        "source": "augustine",
        "text": "Luke, on the other hand, omits all that may have passed between Him and His disciples during the forty days, and, after giving the history of the first day of His resurrection-life, when He showed Himself to the larger number in Jerusalem, he silently connects therewith the closing day on which He ascended up into heaven.",
        "locator": "Book III, Chapter XXV, §83",
        "edition": "Nicene and Post-Nicene Fathers, First Series, vol. 6 (St. Augustin: Sermon on the Mount; Harmony of the Gospels; Homilies on the Gospels), CCEL plain-text edition",
        "url": "https://ccel.org/ccel/schaff/npnf106/cache/npnf106.txt",
        "file": "data/sources/augustine/harmony_of_the_gospels.txt"
      }
    ],
    "links": []
  }
];
