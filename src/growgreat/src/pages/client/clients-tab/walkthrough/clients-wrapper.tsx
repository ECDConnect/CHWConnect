import Joyride, {
  CallBackProps,
  TooltipRenderProps,
  Step as StepType,
} from 'react-joyride';
import { Button, Card, SliderPagination, Typography } from '@ecdlink/ui';
import { useWalkthroughContext } from '@/context/walkthrougContext';
import { getJoyrideStyles } from '@/components/walkthrough/styles';
import momImage from '@/assets/momImage.png';

export type ClientsWrapperProps = {
  steps: StepType[];
  type: string;
};

export default function ClientsWrapper(props: ClientsWrapperProps) {
  const {
    setState,
    state: { run, stepIndex },
  } = useWalkthroughContext();

  const disableNextButton =
    props.type === 'multi'
      ? stepIndex === 0 || stepIndex === 1 || stepIndex === 4
      : false;

  function Tooltip({
    backProps,
    continuous,
    index,
    isLastStep,
    primaryProps,
    skipProps,
    step,
    tooltipProps,
  }: TooltipRenderProps) {
    return (
      <div {...tooltipProps} className="ml-2">
        <Card className="rounded-2xl p-6">
          <div>
            {step.content && (
              <div className="flex items-center gap-2 align-middle">
                <div className="bg-tertiary flex h-24 w-24 items-center justify-center rounded-full">
                  <img src={momImage} alt="momImage" className="h-26 w-29" />
                </div>
                <Typography
                  color={'textDark'}
                  type={'h2'}
                  weight={'normal'}
                  text={String(step?.content)}
                />
              </div>
            )}
          </div>
          <div className="mt-4 flex items-center justify-end gap-4">
            <SliderPagination
              totalItems={9}
              activeIndex={index}
              className={'p-4'}
            />
            {!disableNextButton && (
              <div {...primaryProps} className={'w-full'}>
                <Button
                  size="small"
                  type="filled"
                  color="primary"
                  className={''}
                  onClick={() => {}}
                  text={isLastStep ? 'Close' : 'Next'}
                  textColor="white"
                  icon={isLastStep ? 'XIcon' : 'ArrowCircleRightIcon'}
                />
              </div>
            )}
          </div>
        </Card>
      </div>
    );
  }

  const handleCallback = async (data: CallBackProps) => {
    const { action, index, lifecycle, type } = data;

    if (type === 'step:after' && index === 0) {
      setState({ run: true, stepIndex: 1, enableButton: false });
    } else if (type === 'step:after' && index === 1) {
      setState({ run: true, stepIndex: 2, enableButton: false });
    } else if (type === 'step:after' && index === 2) {
      setState({ run: true, stepIndex: 3 });
    } else if (type === 'step:after' && index === 3) {
      setState({ run: true, stepIndex: 4 });
    } else if (type === 'step:after' && index === 4) {
      setState({ run: true, stepIndex: 5 });
    } else if (type === 'step:after' && index === 5) {
      setState({ run: false, stepIndex: 0, tourActive: false });
    } else if (
      action === 'reset' ||
      lifecycle === 'complete' ||
      type === 'tour:end'
    ) {
      setState({ run: false, stepIndex: 0, tourActive: false });
    }
  };

  return (
    <div>
      <Joyride
        callback={handleCallback}
        continuous
        run={run}
        stepIndex={stepIndex}
        steps={props.steps}
        tooltipComponent={Tooltip}
        scrollToFirstStep
        showProgress
        showSkipButton
        disableOverlayClose
        styles={getJoyrideStyles(
          props.type === 'multi' ? stepIndex === 5 : stepIndex === 2,
          false
        )}
      />
    </div>
  );
}
