import apis from '../helpers/api';
import str from '../helpers/str';
import config from '../helpers/config';

export default () => {
  // const gHelper = globalHelper();

  return {
    str: { ...str },
    config: { ...config },
    api: { ...apis }, 
  };
};
