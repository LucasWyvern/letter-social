export default ({ config }) => {
  const usePagesBase = process.env.EXPO_PAGES_BASE === '1';
  return {
    ...config,
    name: 'Interstellar News (Lab 7)',
    slug: 'letter-social-lab7',
    experiments: {
      ...(config.experiments || {}),
      baseUrl: usePagesBase ? '/letter-social' : '',
    },
  };
};
