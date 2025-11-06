// Enhanced sentiment analysis for Tamil, Tanglish, English, and Emojis
const positiveWords = [
  // Tamil
  'நல்ல', 'அருமை', 'சிறப்பு', 'மகிழ்ச்சி', 'அற்புதம்',
  // Tanglish
  'nalla', 'super', 'semma', 'mass', 'thara', 'vera level', 'kalakkal',
  // English
  'good', 'great', 'awesome', 'amazing', 'excellent', 'wonderful', 'fantastic',
  'perfect', 'love', 'best', 'beautiful', 'brilliant', 'outstanding',
  'நல்ல', 'அருமை', 'சிறப்பு', 'மகிழ்ச்சி', 'அற்புதம்',
  
  'nalla', 'super', 'semma', 'mass', 'thara', 'vera level', 'kalakkal',
  
  'good', 'great', 'awesome', 'amazing', 'excellent', 'wonderful', 'fantastic',
  'perfect', 'love', 'best', 'beautiful', 'brilliant', 'outstanding',
      
      'நல்ல', 'அருமை', 'சிறப்பு', 'மகிழ்ச்சி', 'அற்புதம்','மகிழ்ச்சி', 'அற்புதம்', 'விசித்திரம்', 'சிறந்தது',
      'அன்பு', 'மகிழ்ச்சி', 'நல்லது', 'ஆதரவு', 'அதிசயம்', 'நன்றாக', 'உற்சாகம்', 'அழகு', 'விருப்பு','நட்பு',
       'அருமை', 'நம்பிக்கை', 'வெற்றி', 'சாதனை', 'மதிப்பு', 'இல்ஹாம்',
      
      'nalla', 'super', 'semma', 'mass', 'thara', 'vera level','magizhchi', 'arputham', 'visithiram', 'sirandhathu',
      'anbu', 'magizhchi', 'nalladhu', 'aatharavu', 'athisayam', 'nandraga', 'urchaagam', 'azhagu', 'viruppu','natpu',
      'arumai', 'nambikkai', 'vettri', 'saadhanai', 'madhippu', 'ilham',"Sema",
    
      'good', 'great', 'awesome', 'amazing', 'excellent', 'wonderful', 'fantastic',
      'perfect', 'love', 'beautiful', 'best', 'brilliant', 'outstanding','happy', 'amazing', 'fantastic', 'best',
      'love', 'enjoy', 'good', 'support', 'wonderful', 'nice', 'excited', 'beautiful', 'like', 'friendly', 'awesome',
      'hope', 'winner', 'success', 'respect', 'inspired', "excellent","thx","Excellent","Nice👌",  
];

const negativeWords = [
  // Tamil
  'மோசம்', 'கெட்டது', 'சோகம்', 'வருத்தம்', 'பயங்கரம்',
  // Tanglish
  'mokka', 'waste', 'boring', 'worst', 'poor', 'konjam', 'illa',
  // English
  'bad', 'worst', 'terrible', 'horrible', 'awful', 'disappointing',
  'poor', 'waste', 'boring', 'hate', 'useless', 'pathetic','மோசம்', 'கெட்டது', 'சோகம்', 'வருத்தம்', 'பயங்கரம்',
  
  'mokka', 'waste', 'boring', 'worst', 'poor', 'konjam', 'illa',
  
  'bad', 'worst', 'terrible', 'horrible', 'awful', 'disappointing',
  'poor', 'waste', 'boring', 'hate', 'useless', 'pathetic',
  
  'மோசம்', 'கெட்ட', 'சோகம்', 'வருத்தம்', 'கோபம்','மோசம்', 'மிக மோசம்', 'வெறுப்பு',
  'பிரச்சனை', 'கோபம்', 'பயனற்ற', 'எரிச்சல்', 'சலிப்பு', 'தோல்வி', 'மோசடி', 'கழிவு',
  
  'mosam', 'waste', 'boring', 'worst', 'poor', 'cheap','mosam', 'migamosam', 'veruppu', 'pirachchanai',
  'kobam', 'payanatra', 'erichchal', 'salippu', 'tholvai', 'mosadi', 'kazhivu','murivu', 'thunbam', 'nerukkadi',
  'vedhanai', 'thondaravu', 'mosamthan', 'vanjakam', 'thazhvu', 'kobam', 'parithabam', 'avamaanam', 'izhivana',
  'kanavugal murivu', 'sikkal', 'sogamana', 'vettri izhappu', 'bayam', 'avanambikkai',
  
  'bad', 'terrible', 'horrible', 'awful', 'disappointing', 'poor',
  'worst', 'hate', 'dislike', 'useless', 'waste', 'boring','bad', 'worst', 'hate', 'problem', 'angry',
  'useless', 'annoying', 'boring', 'fail', 'cheating', 'waste', 'disappointed', 'fear', 'shame', 'liar',
  'fraud', 'sad', 'weak', 'ignore'
];

const questionWords = [
  // English
  'what', 'where', 'when', 'why', 'who', 'which', 'how',
  // Tamil
  'என்ன', 'எங்கே', 'எப்போது', 'ஏன்', 'யார்', 'எது', 'எப்படி',
  // Tanglish
  'enna', 'enga', 'eppo', 'yean', 'yaar', 'edhu', 'eppadi'
];

const attentionWords = [
  // English
  'urgent', 'immediately', 'emergency', 'asap', 'help', 'fast', 'quick',
  'reply', 'respond', 'attention', 'important', 'critical', 'serious',
  // Tamil
  'அவசரம்', 'உடனடியாக', 'உதவி',
  // Tanglish
  'avasaram', 'udane', 'help', 'fast reply', 'quick reply'
];

const positiveEmojis = [
  '😊', '😄', '😃', '😀', '😁', '🥰', '😍', '🤩', '👍', '❤️', '💖', '💕',
  '🎉', '✨', '👏', '🙌', '💪', '🔥', '⭐', '💯', '♥️', '❤', '💝', '💓', '💗', '💞','😊', '😄', '😃', '😀', '😁', '🥰', '😍', '🤩', '👍', '❤', '💖', '💕',
  '🎉', '✨', '👏', '🙌', '💪', '🔥', '⭐', '💯', '♥', '❤', '💝', '💓', '💗', '💞','📈','🔥','⚡','🕺🏻','💫','💯','🎉'
  ,'🎊','❤‍🔥','🫀','🫂','🫶🏻','👍🏻','👌🏻','🤝','💃🏻','🔥','🎂','🧨'
];

const negativeEmojis = [
  '😢', '😭', '😤', '😠', '😡', '🤬', '👎', '💔', '😒', '😑', '🙄',
  '😫', '😩', '😰', '😣', '😖', '😓', '😥', '😪',  '😤', '😠', '😡', '🤬', '👎', '💔', '😒', '😑', '🙄',
  '😫', '😩', '😰', '😣', '😖', '😪','😏','😒','😞','😫','😖','😣','☹','🙁','😕','😟',
  ,'😔','😩','😢','😤','😠','😡','🤬','🤮','🤢','🤡','💩','👎','🖕','📉','❌'
];

export const analyzeSentiment = async (text: string): Promise<'positive' | 'negative' | 'neutral' | 'questions' | 'attention'> => {
  const lowerText = text.toLowerCase();

  // Check for questions first
  if (text.includes('?') || questionWords.some(word => lowerText.includes(word.toLowerCase()))) {
    return 'questions';
  }

  // Check for attention/urgent matters
  if (attentionWords.some(word => lowerText.includes(word.toLowerCase()))) {
    return 'attention';
  }

  // Check for red heart emoji - automatic positive
  if (text.includes('❤️') || text.includes('❤')) {
    return 'positive';
  }

  const words = lowerText.split(/\s+/);
  let positiveScore = 0;
  let negativeScore = 0;

  // Check each word against positive and negative word lists
  words.forEach(word => {
    if (positiveWords.includes(word.toLowerCase())) {
      positiveScore++;
    }
    if (negativeWords.includes(word.toLowerCase())) {
      negativeScore++;
    }
  });

  // Count emojis
  const emojiScore = positiveEmojis.reduce((score, emoji) => {
    return score + (text.split(emoji).length - 1);
  }, 0);

  const negativeEmojiScore = negativeEmojis.reduce((score, emoji) => {
    return score + (text.split(emoji).length - 1);
  }, 0);

  positiveScore += emojiScore;
  negativeScore += negativeEmojiScore;

  // If there's any positive emoji, ensure it contributes to positive sentiment
  if (emojiScore > 0) {
    positiveScore = Math.max(positiveScore, 1);
  }

  if (positiveScore > negativeScore) return 'positive';
  if (negativeScore > positiveScore) return 'negative';
  return 'neutral';
};