export type ConfigType = {
  graphQlApi: string;
  authApi: string;
  themeUrl: string;
  configUrl: string | undefined;
};

export const Config: ConfigType = {
  graphQlApi: '',
  authApi: '',
  themeUrl: '',
  configUrl: '',
};

export const toolbarOptions = [
  ['bold', 'italic', 'underline', 'strike'],
  [{ align: [] }],
  [{ list: 'ordered' }, { list: 'bullet' }],
  [{ header: [1, 2, 3, 4, 5, 6, false] }],
  ['clean'], // remove formatting button
];

// export const toolbarOptions = [
//   ['bold', 'italic', 'underline', 'strike'],
//   [{ align: [] }],

//   [{ list: 'ordered' }, { list: 'bullet' }],
//   [{ indent: '-1' }, { indent: '+1' }],

//   [{ size: ['small', false, 'large', 'huge'] }],
//   [{ header: [1, 2, 3, 4, 5, 6, false] }],
//   ['link', 'image', 'video'],
//   [{ color: [] }, { background: [] }],

//   ['clean'], // remove formatting button
// ];
