import axios from 'axios';

const API_KEY = 'AIzaSyCWjNOyWwkrPR7-b9_csp76RwvR_yfZ_rs';

export const extractVideoId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/watch\?v=|youtu.be\/)([^&\n?#]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

export const fetchVideoDetails = async (videoId: string) => {
  const response = await axios.get(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${API_KEY}`
  );
  return {
    ...response.data.items[0].snippet,
    statistics: response.data.items[0].statistics
  };
};

export const fetchComments = async (videoId: string) => {
  let allComments = [];
  let nextPageToken = '';

  try {
    do {
      const response = await axios.get(
        `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&key=${API_KEY}&maxResults=100${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`
      );
      
      allComments = [...allComments, ...response.data.items.map((item: any) => ({
        id: item.id,
        text: item.snippet.topLevelComment.snippet.textOriginal,
        timestamp: item.snippet.topLevelComment.snippet.publishedAt,
        likeCount: item.snippet.topLevelComment.snippet.likeCount,
      }))];

      nextPageToken = response.data.nextPageToken;
      
    } while (nextPageToken); // Remove the 500 comment limit

  } catch (error) {
    console.error('Error fetching comments:', error);
  }

  return allComments;
};