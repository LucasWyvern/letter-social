export default ({ config }) => {
  const usePagesBase = process.env.EXPO_PAGES_BASE === '1';
  return {
    ...config,
    name: 'Interstellar News',
    slug: 'letter-social',
    experiments: {
      ...(config.experiments || {}),
      baseUrl: usePagesBase ? '/letter-social' : '',
    },
  };
};
