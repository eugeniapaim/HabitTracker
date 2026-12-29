import styled from 'styled-components'
import { Card } from '../../components/Dashboard/sharedStyles'

export const Page = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 4px 0 24px;
`

export const Header = styled.header`
  padding: 12px 4px;

  h1 {
    font-size: clamp(24px, 3vw, 34px);
    font-weight: 800;
  }

  p {
    margin-top: 5px;
    color: #6f756f;
    font-size: 13px;
    line-height: 1.5;
  }
`

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-items: start;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`

export const Panel = styled(Card)`
  min-width: 0;

  h2 {
    font-size: 17px;
  }

  > p {
    margin-top: 4px;
    color: #707770;
    font-size: 11px;
  }
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 18px;
`

export const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #707770;
  font-size: 10px;

  input,
  select {
    width: 100%;
    min-height: 42px;
    border: 1px solid #dce2dc;
    border-radius: 12px;
    background: #f1f4f1;
    padding: 0 12px;
    color: #171a17;
    font: inherit;
  }

  input:disabled {
    color: #707770;
    cursor: not-allowed;
  }
`

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;

  button {
    min-height: 40px;
    border: 0;
    border-radius: 20px;
    background: #edf1ed;
    padding: 0 16px;
    color: #171a17;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  button[type='submit'],
  .primary {
    background: #111111;
    color: #ffffff;
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 380px) {
    flex-direction: column-reverse;

    button {
      width: 100%;
    }
  }
`

export const Feedback = styled.p<{ $error?: boolean }>`
  border-radius: 10px;
  background: ${({ $error }) => ($error ? '#fee4e2' : '#eef6d8')};
  padding: 10px 12px;
  color: ${({ $error }) => ($error ? '#9e3527' : '#4f6417')};
  font-size: 11px;
`

export const SecurityPanel = styled(Panel)`
  grid-column: 1 / -1;
`

export const SecurityActions = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 18px;

  button {
    min-height: 40px;
    border: 0;
    border-radius: 20px;
    background: #edf1ed;
    padding: 0 16px;
    color: #171a17;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  .danger {
    background: #fee4e2;
    color: #9e3527;
  }

  @media (max-width: 520px) {
    flex-direction: column;

    button {
      width: 100%;
    }
  }
`

export const ConfirmOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 80;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(17 17 17 / 45%);
`

export const ConfirmDialog = styled.div`
  width: min(100%, 420px);
  border-radius: 20px;
  background: #fff;
  padding: 24px;
  box-shadow: 0 16px 48px rgb(0 0 0 / 18%);
  text-align: center;

  h2 {
    font-size: 20px;
  }

  p {
    margin-top: 8px;
    color: #707770;
    font-size: 12px;
  }
`

export const ConfirmActions = styled(Actions)`
  justify-content: center;
  margin-top: 20px;

  .danger {
    background: #d92d20;
    color: #fff;
  }
`

export const StatusMessage = styled(Card)`
  min-height: 180px;
  display: grid;
  place-items: center;
  color: #707770;
  text-align: center;

  &[data-error='true'] {
    color: #9e3527;
  }
`
