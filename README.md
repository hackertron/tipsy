# Tipsy 微醺

A bilingual (English / 中文) drinking card game for adults. Pass one phone around: truths, dares, votes, never have I ever and duels, with a clean friends mode and three spicier heat levels.

中英双语成人酒桌游戏：真心话、大冒险、投票、我从来没有、对决，有清爽的朋友局，也有三档更火辣的尺度，一部手机轮流玩。

**18+ and legal drinking age only. 仅限已成年并达到法定饮酒年龄者。**

Any card can be swapped with no penalty, touching is only with people who say yes, and water counts as a sip.
任何牌都可以换，肢体接触须双方自愿，喝水也算。

## Modes 模式

- **Friends 朋友局**: its own deck of silly truths, dares and group games. Nothing flirty, no touching, one sip at most, and any sip can be a soft drink or a mini dare instead. 独立牌组，只搞笑不暧昧，没有肢体接触，每次最多一口，喝饮料或做个小惩罚都行。
- **Warm, Flirty, Steamy 微热、暧昧、火辣**: the original deck, from mild to explicit. 原版牌组，尺度由低到高。

Friends mode never draws from the original deck. 朋友局不会抽到原版牌组里的牌。

## Play 开始玩

- [Tipsy 微醺](https://hackertron.github.io/tipsy/): the card game. Pick **Friends** on the first screen for the clean deck. 卡牌版，在首页选“朋友局”就是清爽版。
- [Tipsy after dark 微醺深夜版](https://hackertron.github.io/tipsy/after-dark/): a separate, explicit 3D spin-the-bottle with dice, party and couple decks. It has no friends mode, and the card game doesn't link to it. 独立的3D转瓶和骰子，尺度很大，有派对和情侣牌组；没有朋友局，卡牌版里也不会跳转过来。

After dark uses [three.js](https://threejs.org) 0.170.0 (MIT), bundled in `after-dark/vendor`. Its cards are in `after-dark/cards.js`; serve the folder over HTTP to run it locally.

The card game is one file, `index.html`. Open it in a browser to play. The original cards are in the `C` array, friends cards in `F` and mini dares in `M`.
